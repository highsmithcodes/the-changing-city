
import { useQuery } from "@tanstack/react-query";

import type { FeatureCollection, Feature } from "geojson";
import type { FootprintProperties } from "@/types/denver";

export type BuildingCollection = FeatureCollection<
    GeoJSON.Geometry,
    FootprintProperties
> & {
    metadata?: {
        [key: string]: unknown;
    };
};

export type BuildingBounds = {
    west: number;
    south: number;
    east: number;
    north: number;
};

async function fetchBuildings(
    bounds: BuildingBounds,
    signal: AbortSignal
): Promise<BuildingCollection> {
    const params = new URLSearchParams({
        west: bounds.west.toString(),
        south: bounds.south.toString(),
        east: bounds.east.toString(),
        north: bounds.north.toString(),
    });

    const response = await fetch(
        `/api/buildings?${params.toString()}`,
        { signal }
    );

    if (!response.ok) {
        throw new Error(
            `Buildings API returned ${response.status}`
        );
    }

    return response.json();
}

export function useBuildings(bounds: BuildingBounds | null) {
    return useQuery({
        queryKey: ["buildings", bounds],
        queryFn: ({ signal }) => {
            if (!bounds) {
                throw new Error("Map bounds are unavailable");
            }

            return fetchBuildings(bounds, signal);
        },
        enabled: bounds !== null,
    });
}
