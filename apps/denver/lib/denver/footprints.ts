
import { normalizeAddress } from "./address";

import type {
    Permit,
    FootprintCollection,
    MatchedFootprintCollection,
    PermitLookupEntry,
} from "../../types/denver";

export function buildPermitLookup(
    permits: Permit[]
): Map<string, PermitLookupEntry> {
    const permitLookup = new Map<string, PermitLookupEntry>();

    permits.forEach((permit) => {
        const address = permit.attributes.ADDRESS;
        const timestamp = permit.attributes.DATE_ISSUED;

        if (
            !address ||
            !timestamp ||
            permit.attributes.CLASS !== "New Building"
        ) {
            return;
        }

        const normalizedAddress = normalizeAddress(address);

        if (!normalizedAddress) return;

        const year = new Date(timestamp).getFullYear();

        const existing = permitLookup.get(normalizedAddress);

        // Keep the earliest new-building permit for this address.
        if (!existing || year < existing.year) {
            permitLookup.set(normalizedAddress, {
                year,
                permitNumber: permit.attributes.PERMIT_NUM,
            });
        }
    });

    return permitLookup;
}

export function matchFootprintsToPermits(
    footprints: FootprintCollection,
    permits: Permit[],
    activeYear: number
): MatchedFootprintCollection {
    const permitLookup = buildPermitLookup(permits);

    const matchedFeatures = footprints.features.flatMap((feature) => {
        const address = feature.properties.permit_address;

        if (!address) return [];

        const normalizedAddress = normalizeAddress(address);

        const match = permitLookup.get(normalizedAddress);

        if (!match || match.year > activeYear) return [];

        return [{
            ...feature,
            properties: {
                ...feature.properties,
                permitYear: match.year,
                permitNumber: match.permitNumber,
            },
        }];
    });

    return {
        type: "FeatureCollection",
        features: matchedFeatures,
    };
}
