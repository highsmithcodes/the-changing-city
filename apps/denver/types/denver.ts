
import type {
    Feature,
    FeatureCollection,
    Point,
    Polygon,
} from "geojson";

export type Permit = {
    attributes: {
        OBJECTID: number;
        ADDRESS: string | null;
        PERMIT_NUM: string;
        CLASS: string | null;
        DATE_ISSUED: number | null;
    };
    geometry: {
        x: number;
        y: number;
    } | null;
};

export type PermitProperties = {
    address: string | null;
    permitNumber: string;
    permitClass: string | null;
};

export type BuildingPermit = {
    permitNumber: string | null;
    permitClass: string | null;
    contractorName: string | null;
    valuation: number | null;
    units: number | null;
    issuedAt: string | null;
};

export type FootprintProperties = {
    HEIGHT?: number | null;
    SQFEET?: number | null;
    PROP_CITY?: string | null;
    PROP_ZIP?: string | null;
    BUILD_ID: string | null;
    PROP_ADDR?: string | null;
    source?: string;
    permit_address?: string;
    Confidence?: number;
    permitYear?: number;
    permitNumber?: string;
    OCC_CLS?: string;
    match_method?: string;
    contractor_name: string | null;
    valuation: number | null;
    units: number | null;
    permit_class: string | null;
    issued_at: string | null;
    permits?: BuildingPermit[];
};

export type MatchedFootprintProperties = FootprintProperties & {
    permitYear: number;
    permitNumber: string;
};

export type FootprintCollection = FeatureCollection<
    Polygon,
    FootprintProperties
>;

export type MatchedFootprintCollection = FeatureCollection<
    Polygon,
    MatchedFootprintProperties
>;

export type PermitFeature = Feature<Point, PermitProperties>;

export type PermitCollection = FeatureCollection<
    Point,
    PermitProperties
>;

export type PermitLookupEntry = {
    year: number;
    permitNumber: string;
};
