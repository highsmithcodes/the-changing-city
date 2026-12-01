
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/denver/db";
import type { Permit } from "@/types/denver";

export async function GET() {
    try {
        const result = await db.execute(sql`
            SELECT
                raw_attributes,
                ST_X(geom) AS longitude,
                ST_Y(geom) AS latitude
            FROM permits
            ORDER BY issued_at ASC
        `);

        const permits: Permit[] = result.rows.map((row) => {
            const attributes = row.raw_attributes as Permit["attributes"];

            const longitude = row.longitude == null
                ? null
                : Number(row.longitude);

            const latitude = row.latitude == null
                ? null
                : Number(row.latitude);

            return {
                attributes,
                geometry:
                    longitude !== null &&
                        latitude !== null &&
                        Number.isFinite(longitude) &&
                        Number.isFinite(latitude)
                        ? {
                            x: longitude,
                            y: latitude,
                        }
                        : null,
            };
        });

        return NextResponse.json(permits);
    } catch (error) {
        console.error("Failed to load permits:", error);

        return NextResponse.json(
            { error: "Failed to load permits" },
            { status: 500 }
        );
    }
}
