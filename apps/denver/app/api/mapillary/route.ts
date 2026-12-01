
import { NextRequest, NextResponse } from "next/server";

type MapillaryImage = {
    id: string;
    thumb_1024_url?: string;
    captured_at?: number;
    compass_angle?: number;
    camera_type?: string;
    quality_score?: number;
    computed_geometry?: {
        type: "Point";
        coordinates: [number, number];
    };
};

export async function GET(request: NextRequest) {
    const token = process.env.MAPILLARY_ACCESS_TOKEN;

    if (!token) {
        return NextResponse.json(
            { error: "Mapillary access token is not configured." },
            { status: 500 }
        );
    }

    const params = request.nextUrl.searchParams;

    const lat = Number(params.get("lat"));
    const lng = Number(params.get("lng"));

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
    ) {
        return NextResponse.json(
            { error: "Valid latitude and longitude are required." },
            { status: 400 }
        );
    }

    try {
        const mapillaryParams = new URLSearchParams({
            lat: String(lat),
            lng: String(lng),
            radius: "50",
            limit: "10",
            fields: [
                "id",
                "thumb_1024_url",
                "captured_at",
                "compass_angle",
                "camera_type",
                "quality_score",
                "computed_geometry",
            ].join(","),
        });

        const response = await fetch(
            `https://graph.mapillary.com/images?${mapillaryParams}`,
            {
                headers: {
                    Authorization: `OAuth ${token}`,
                },
                cache: "no-store",
            }
        );

        if (!response.ok) {
            const errorText = await response.text();

            console.error("Mapillary API error:", response.status, errorText);

            return NextResponse.json(
                { error: "Unable to retrieve Mapillary imagery." },
                { status: 502 }
            );
        }

        const data = await response.json();

        const images = (data.data ?? []) as MapillaryImage[];

        return NextResponse.json({
            count: images.length,
            images,
        });
    } catch (error) {
        console.error("Mapillary request failed:", error);

        return NextResponse.json(
            { error: "Mapillary request failed." },
            { status: 500 }
        );
    }
}
