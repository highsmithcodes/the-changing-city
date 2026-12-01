
import type {
    Permit,
    PermitCollection,
    PermitFeature,
} from "../../types/denver";

export function getPermitYears(permits: Permit[]): number[] {
    return permits
        .map((permit) => {
            const timestamp = permit.attributes.DATE_ISSUED;

            return timestamp
                ? new Date(timestamp).getFullYear()
                : null;
        })
        .filter((year): year is number => year !== null);
}

export function getVisiblePermits(
    permits: Permit[],
    activeYear: number
): Permit[] {
    return permits.filter((permit) => {
        const timestamp = permit.attributes.DATE_ISSUED;

        if (!timestamp) return false;

        const year = new Date(timestamp).getFullYear();

        return (
            year <= activeYear &&
            permit.attributes.CLASS === "New Building"
        );
    });
}

export function toPermitGeoJSON(
    permits: Permit[]
): PermitCollection {
    const features: PermitFeature[] = permits.flatMap((permit) => {
        if (!permit.geometry) return [];

        const lng = Number(permit.geometry.x);
        const lat = Number(permit.geometry.y);

        const validCoordinates =
            Number.isFinite(lng) &&
            Number.isFinite(lat) &&
            lng >= -180 &&
            lng <= 180 &&
            lat >= -90 &&
            lat <= 90;

        if (!validCoordinates) return [];

        return [{
            type: "Feature",
            geometry: {
                type: "Point",
                coordinates: [lng, lat],
            },
            properties: {
                address: permit.attributes.ADDRESS,
                permitNumber: permit.attributes.PERMIT_NUM,
                permitClass: permit.attributes.CLASS,
            },
        }];
    });

    return {
        type: "FeatureCollection",
        features,
    };
}
