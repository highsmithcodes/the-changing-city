import json
import os
from pathlib import Path

import ijson
import psycopg
from psycopg.types.json import Jsonb

ROOT = Path(__file__).resolve().parents[2]

FOOTPRINTS_FILE = ROOT / "web/public/data/colorado_building_footprints.geojson"

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "dbname=the_changing_city",
)

SOURCE_KEY = "colorado_building_footprints"


def main():
    if not FOOTPRINTS_FILE.exists():
        raise FileNotFoundError(FOOTPRINTS_FILE)

    print(f"Reading: {FOOTPRINTS_FILE}")
    print("Connecting to PostgreSQL...")

    with psycopg.connect(DATABASE_URL) as conn, conn.cursor() as cur:
        cur.execute(
            """
                SELECT id
                FROM data_sources
                WHERE source_key = %s
                """,
            (SOURCE_KEY,),
        )

        result = cur.fetchone()

        if result is None:
            raise RuntimeError(
                f"Data source '{SOURCE_KEY}' not found. Run the initial schema first."
            )

        source_id = result[0]

        # Temporary staging table for efficient bulk loading.
        cur.execute(
            """
                CREATE TEMP TABLE building_import (
                    source_building_id TEXT,
                    source_object_id TEXT,
                    source_uuid TEXT,
                    address TEXT,
                    city TEXT,
                    zip_code TEXT,
                    occupancy_class TEXT,
                    primary_occupancy TEXT,
                    height_m NUMERIC,
                    area_sqft NUMERIC,
                    area_sqm NUMERIC,
                    geometry_json JSONB,
                    raw_attributes JSONB
                )
                """
        )

        print("Streaming building footprints...")

        processed = 0
        skipped = 0

        with (
            open(FOOTPRINTS_FILE, "rb") as file,
            cur.copy(
                """
                    COPY building_import (
                        source_building_id,
                        source_object_id,
                        source_uuid,
                        address,
                        city,
                        zip_code,
                        occupancy_class,
                        primary_occupancy,
                        height_m,
                        area_sqft,
                        area_sqm,
                        geometry_json,
                        raw_attributes
                    ) FROM STDIN
                    """
            ) as copy,
        ):
            for feature in ijson.items(file, "features.item"):
                properties = feature.get("properties") or {}
                geometry = feature.get("geometry")

                if not geometry:
                    skipped += 1
                    continue

                building_id = properties.get("BUILD_ID")

                if building_id is None:
                    skipped += 1
                    continue

                copy.write_row(
                    (
                        str(building_id),
                        str(properties["OBJECTID"])
                        if properties.get("OBJECTID") is not None
                        else None,
                        properties.get("UUID"),
                        properties.get("PROP_ADDR"),
                        properties.get("PROP_CITY"),
                        str(properties["PROP_ZIP"])
                        if properties.get("PROP_ZIP") is not None
                        else None,
                        properties.get("OCC_CLS"),
                        properties.get("PRIM_OCC"),
                        properties.get("HEIGHT"),
                        properties.get("SQFEET"),
                        properties.get("SQMETERS"),
                        Jsonb(json.loads(json.dumps(geometry, default=float))),
                        Jsonb(json.loads(json.dumps(properties, default=float))),
                    )
                )

                processed += 1

                if processed % 25000 == 0:
                    print(f"  Processed {processed:,} footprints")

        print(f"Finished streaming {processed:,} footprints.")
        print(f"Skipped: {skipped:,}")

        print("Inserting buildings into database...")

        cur.execute(
            """
                INSERT INTO buildings (
                    source_id,
                    source_building_id,
                    source_object_id,
                    source_uuid,
                    address,
                    city,
                    zip_code,
                    occupancy_class,
                    primary_occupancy,
                    height_m,
                    area_sqft,
                    area_sqm,
                    geom,
                    raw_attributes
                )
                SELECT
                    %s,
                    source_building_id,
                    source_object_id,
                    source_uuid,
                    address,
                    city,
                    zip_code,
                    occupancy_class,
                    primary_occupancy,
                    height_m,
                    area_sqft,
                    area_sqm,
                    ST_SetSRID(
                        ST_GeomFromGeoJSON(geometry_json::text),
                        4326
                    ),
                    raw_attributes
                FROM building_import
                ON CONFLICT (source_id, source_building_id)
                DO NOTHING
                """,
            (source_id,),
        )

        inserted = cur.rowcount

        print(f"Inserted: {inserted:,}")

        # Transaction commits when the connection context exits.

    # Verify the final database count.
    with psycopg.connect(DATABASE_URL) as conn, conn.cursor() as cur:
        cur.execute(
            """
                SELECT COUNT(*)
                FROM buildings
                WHERE source_id = (
                    SELECT id
                    FROM data_sources
                    WHERE source_key = %s
                )
                """,
            (SOURCE_KEY,),
        )

        total = cur.fetchone()[0]

    print("\n--- Import Summary ---")
    print(f"Processed: {processed:,}")
    print(f"Inserted:  {inserted:,}")
    print(f"Skipped:   {skipped:,}")
    print(f"In database: {total:,}")


if __name__ == "__main__":
    main()
