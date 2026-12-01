
import { NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/denver/db";
import type { BuildingPermit } from "@/types/denver";

const MAX_FEATURES = 10_000;

type BuildingRow = {
    source_building_id: string;
    address: string | null;
    city: string | null;
    zip_code: string | null;
    occupancy_class: string | null;
    primary_occupancy: string | null;
    height_m: string | null;
    area_sqft: string | null;
    area_sqm: string | null;
    geometry: GeoJSON.Geometry;

    permit_year: number | null;
    permit_number: string | null;
    contractor_name: string | null;
    valuation: string | null;
    units: string | null;
    permit_class: string | null;
    issued_at: Date | string | null;

    permits: BuildingPermit[];
};

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;

    const west = Number(params.get("west"));
    const south = Number(params.get("south"));
    const east = Number(params.get("east"));
    const north = Number(params.get("north"));

    const bounds = [west, south, east, north];

    if (
        bounds.some((value) => !Number.isFinite(value)) ||
        west < -180 ||
        east > 180 ||
        south < -90 ||
        north > 90 ||
        west >= east ||
        south >= north
    ) {
        return NextResponse.json(
            {
                error: "Invalid bounding box. Expected west, south, east, north.",
            },
            { status: 400 }
        );
    }

    try {
        const result = await db.execute(sql`
            SELECT
                b.source_building_id,
                b.address,
                b.city,
                b.zip_code,
                b.occupancy_class,
                b.primary_occupancy,
                b.height_m,
                b.area_sqft,
                b.area_sqm,

                development.permit_year,
                development.permit_number,
                development.contractor_name,
                development.valuation,
                development.units,
                development.permit_class,
                development.issued_at,

                COALESCE(
                    history.permits,
                    '[]'::jsonb
                ) AS permits,

                ST_AsGeoJSON(b.geom)::json AS geometry

            FROM buildings b

            -- Earliest trusted New Building permit.
            LEFT JOIN LATERAL (
                SELECT
                    EXTRACT(
                        YEAR FROM p.issued_at AT TIME ZONE 'America/Denver'
                    )::int AS permit_year,
                    p.permit_number,
                    p.contractor_name,
                    p.valuation,
                    p.units,
                    p.permit_class,
                    p.issued_at

                FROM development_matches dm

                JOIN permits p
                    ON p.id = dm.permit_id

                WHERE
                    dm.building_id = b.id
                    AND dm.match_status = 'trusted'
                    AND p.permit_class = 'New Building'

                ORDER BY p.issued_at ASC

                LIMIT 1
            ) development ON TRUE

            -- All trusted permits associated with this building.
            LEFT JOIN LATERAL (
                SELECT
                    jsonb_agg(
                        jsonb_build_object(
                            'permitNumber', p.permit_number,
                            'permitClass', p.permit_class,
                            'contractorName', p.contractor_name,
                            'valuation', p.valuation,
                            'units', p.units,
                            'issuedAt', p.issued_at
                        )
                        ORDER BY p.issued_at ASC NULLS LAST
                    ) AS permits

                FROM development_matches dm

                JOIN permits p
                    ON p.id = dm.permit_id

                WHERE
                    dm.building_id = b.id
                    AND dm.match_status = 'trusted'
            ) history ON TRUE

            WHERE EXISTS (
                SELECT 1
                FROM development_matches dm
                WHERE
                    dm.building_id = b.id
                    AND dm.match_status = 'trusted'
            )

            AND ST_Intersects(
                b.geom,
                ST_MakeEnvelope(
                    ${west},
                    ${south},
                    ${east},
                    ${north},
                    4326
                )
            )

            LIMIT ${MAX_FEATURES + 1}
        `);

        const rows = result.rows as BuildingRow[];

        const truncated = rows.length > MAX_FEATURES;
        const buildings = rows.slice(0, MAX_FEATURES);

        const features: GeoJSON.Feature[] = buildings.map((building) => ({
            type: "Feature",
            id: building.source_building_id,
            geometry: building.geometry,

            properties: {
                // Building information
                buildingId: building.source_building_id,
                BUILD_ID: building.source_building_id,
                OCC_CLS: building.occupancy_class,
                HEIGHT: building.height_m == null
                    ? null
                    : Number(building.height_m),
                SQFEET: building.area_sqft == null
                    ? null
                    : Number(building.area_sqft),
                PROP_ADDR: building.address,
                PROP_CITY: building.city,
                PROP_ZIP: building.zip_code,
                city: building.city,
                zipCode: building.zip_code,
                primaryOccupancy: building.primary_occupancy,
                areaSqm: building.area_sqm == null
                    ? null
                    : Number(building.area_sqm),

                // Existing permit summary
                permitYear: building.permit_year,
                permitNumber: building.permit_number,
                contractor_name: building.contractor_name,
                valuation: building.valuation == null
                    ? null
                    : Number(building.valuation),
                units: building.units == null
                    ? null
                    : Number(building.units),
                permit_class: building.permit_class,
                issued_at: building.issued_at instanceof Date
                    ? building.issued_at.toISOString()
                    : building.issued_at,

                // Complete permit history
                permits: building.permits.map((permit) => ({
                    ...permit,
                    valuation: permit.valuation == null
                        ? null
                        : Number(permit.valuation),
                    units: permit.units == null
                        ? null
                        : Number(permit.units),
                })),
            },
        }));

        return NextResponse.json(
            {
                type: "FeatureCollection",
                features,
                metadata: {
                    returned: features.length,
                    limit: MAX_FEATURES,
                    truncated,
                },
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch (error) {
        console.error("Buildings API error:", error);

        return NextResponse.json(
            { error: "Failed to retrieve buildings." },
            { status: 500 }
        );
    }
}
