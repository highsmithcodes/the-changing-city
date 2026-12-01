import json
import os
from datetime import UTC, datetime
from pathlib import Path

import ijson
import psycopg
from psycopg.types.json import Jsonb

ROOT = Path(__file__).resolve().parents[2]

PERMITS_FILE = ROOT / "web/public/data/raw_permits.json"

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "dbname=the_changing_city",
)

SOURCE_KEY = "denver_construction_permits"


def epoch_ms_to_datetime(value):
    if value is None:
        return None

    return datetime.fromtimestamp(
        float(value) / 1000,
        tz=UTC,
    )


def numeric_or_none(value):
    if value is None:
        return None

    try:
        return float(value)
    except (ValueError, TypeError):
        return None


def json_compatible(value):
    return json.loads(json.dumps(value, default=float))


def main():
    if not PERMITS_FILE.exists():
        raise FileNotFoundError(PERMITS_FILE)

    print(f"Reading: {PERMITS_FILE}")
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
            raise RuntimeError(f"Data source '{SOURCE_KEY}' not found.")

        source_id = result[0]

        cur.execute(
            """
                CREATE TEMP TABLE permit_import (
                    source_object_id TEXT,
                    permit_number TEXT,
                    issued_at TIMESTAMPTZ,
                    received_at TIMESTAMPTZ,
                    final_at TIMESTAMPTZ,
                    address TEXT,
                    permit_class TEXT,
                    location_description TEXT,
                    units NUMERIC,
                    valuation NUMERIC,
                    contractor_name TEXT,
                    neighborhood TEXT,
                    longitude DOUBLE PRECISION,
                    latitude DOUBLE PRECISION,
                    raw_attributes JSONB
                )
                """
        )

        print("Streaming permits...")

        processed = 0
        skipped = 0

        with (
            open(PERMITS_FILE, "rb") as file,
            cur.copy(
                """
                    COPY permit_import (
                        source_object_id,
                        permit_number,
                        issued_at,
                        received_at,
                        final_at,
                        address,
                        permit_class,
                        location_description,
                        units,
                        valuation,
                        contractor_name,
                        neighborhood,
                        longitude,
                        latitude,
                        raw_attributes
                    ) FROM STDIN
                    """
            ) as copy,
        ):
            for record in ijson.items(file, "item"):
                attributes = record.get("attributes") or {}
                geometry = record.get("geometry") or {}

                object_id = attributes.get("OBJECTID")

                if object_id is None:
                    skipped += 1
                    continue

                x = geometry.get("x")
                y = geometry.get("y")

                copy.write_row(
                    (
                        str(object_id),
                        attributes.get("PERMIT_NUM"),
                        epoch_ms_to_datetime(attributes.get("DATE_ISSUED")),
                        epoch_ms_to_datetime(attributes.get("DATE_RECEIVED")),
                        epoch_ms_to_datetime(attributes.get("FINAL_DATE")),
                        attributes.get("ADDRESS"),
                        attributes.get("CLASS"),
                        attributes.get("LOCATION"),
                        numeric_or_none(attributes.get("UNITS")),
                        numeric_or_none(attributes.get("VALUATION")),
                        attributes.get("CONTRACTOR_NAME"),
                        attributes.get("NEIGHBORHOOD"),
                        x,
                        y,
                        Jsonb(json_compatible(attributes)),
                    )
                )

                processed += 1

                if processed % 5000 == 0:
                    print(f"  Processed {processed:,} permits")

        print(f"Finished streaming {processed:,} permits.")
        print(f"Skipped: {skipped:,}")

        print("Inserting permits into database...")

        cur.execute(
            """
                INSERT INTO permits (
                    source_id,
                    source_object_id,
                    permit_number,
                    issued_at,
                    received_at,
                    final_at,
                    address,
                    permit_class,
                    location_description,
                    units,
                    valuation,
                    contractor_name,
                    neighborhood,
                    geom,
                    raw_attributes
                )
                SELECT
                    %s,
                    source_object_id,
                    permit_number,
                    issued_at,
                    received_at,
                    final_at,
                    address,
                    permit_class,
                    location_description,
                    units,
                    valuation,
                    contractor_name,
                    neighborhood,
                    CASE
                        WHEN longitude IS NOT NULL
                         AND latitude IS NOT NULL
                        THEN ST_SetSRID(
                            ST_MakePoint(longitude, latitude),
                            4326
                        )
                        ELSE NULL
                    END,
                    raw_attributes
                FROM permit_import
                ON CONFLICT (source_id, source_object_id)
                DO NOTHING
                """,
            (source_id,),
        )

        inserted = cur.rowcount

        print(f"Inserted: {inserted:,}")

    with psycopg.connect(DATABASE_URL) as conn, conn.cursor() as cur:
        cur.execute(
            """
                SELECT COUNT(*)
                FROM permits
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
    print(f"Processed:   {processed:,}")
    print(f"Inserted:    {inserted:,}")
    print(f"Skipped:     {skipped:,}")
    print(f"In database: {total:,}")


if __name__ == "__main__":
    main()
