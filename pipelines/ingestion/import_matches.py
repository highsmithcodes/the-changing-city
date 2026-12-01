import json
from pathlib import Path

import psycopg

ROOT = Path(__file__).resolve().parents[2]
MATCHES_FILE = ROOT / "web/public/data/development_matches.json"

DATABASE_URL = "dbname=the_changing_city"

PERMIT_SOURCE = "denver_construction_permits"
BUILDING_SOURCE = "colorado_building_footprints"


def main():
    with open(MATCHES_FILE, "r") as file:
        data = json.load(file)

    matches = data["matches"]

    print(f"Loaded {len(matches):,} trusted matches.")
    print("Connecting to PostgreSQL...")

    with psycopg.connect(DATABASE_URL) as conn, conn.cursor() as cur:
        cur.execute(
            """
                SELECT id FROM data_sources
                WHERE source_key = %s
                """,
            (PERMIT_SOURCE,),
        )
        permit_source_id = cur.fetchone()[0]

        cur.execute(
            """
                SELECT id FROM data_sources
                WHERE source_key = %s
                """,
            (BUILDING_SOURCE,),
        )
        building_source_id = cur.fetchone()[0]

        cur.execute(
            """
                CREATE TEMP TABLE match_import (
                    permit_object_id TEXT,
                    building_source_id TEXT,
                    match_method TEXT,
                    confidence TEXT
                )
                """
        )

        with cur.copy(
            """
                COPY match_import (
                    permit_object_id,
                    building_source_id,
                    match_method,
                    confidence
                ) FROM STDIN
                """
        ) as copy:
            for match in matches:
                copy.write_row(
                    (
                        str(match["permitObjectId"]),
                        str(match["buildingId"]),
                        match["matchMethod"],
                        match["confidence"],
                    )
                )

        print("Resolving permit and building IDs...")

        cur.execute(
            """
                INSERT INTO development_matches (
                    permit_id,
                    building_id,
                    match_method,
                    confidence,
                    match_status
                )
                SELECT
                    p.id,
                    b.id,
                    m.match_method,
                    m.confidence,
                    'trusted'
                FROM match_import m
                JOIN permits p
                    ON p.source_object_id = m.permit_object_id
                    AND p.source_id = %s
                JOIN buildings b
                    ON b.source_building_id = m.building_source_id
                    AND b.source_id = %s
                ON CONFLICT (permit_id, building_id)
                DO NOTHING
                """,
            (permit_source_id, building_source_id),
        )

        inserted = cur.rowcount

        # Count matches that could not be resolved.
        cur.execute(
            """
                SELECT COUNT(*)
                FROM match_import m
                LEFT JOIN permits p
                    ON p.source_object_id = m.permit_object_id
                    AND p.source_id = %s
                LEFT JOIN buildings b
                    ON b.source_building_id = m.building_source_id
                    AND b.source_id = %s
                WHERE p.id IS NULL OR b.id IS NULL
                """,
            (permit_source_id, building_source_id),
        )

        unresolved = cur.fetchone()[0]

        cur.execute("SELECT COUNT(*) FROM development_matches")
        total = cur.fetchone()[0]

    print("\n--- Match Import Summary ---")
    print(f"Source matches: {len(matches):,}")
    print(f"Inserted:       {inserted:,}")
    print(f"Unresolved:     {unresolved:,}")
    print(f"Database total: {total:,}")


if __name__ == "__main__":
    main()
