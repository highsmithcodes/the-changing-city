-- TheChangingCity
-- Initial PostgreSQL + PostGIS schema
CREATE EXTENSION IF NOT EXISTS postgis;
-- 1. Source datasets
CREATE TABLE IF NOT EXISTS data_sources (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_key TEXT NOT NULL UNIQUE,
    source_name TEXT NOT NULL,
    source_url TEXT,
    source_layer TEXT,
    license TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- 2. Building footprints
CREATE TABLE IF NOT EXISTS buildings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_id BIGINT NOT NULL REFERENCES data_sources(id),
    source_building_id TEXT NOT NULL,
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
    geom GEOMETRY(Geometry, 4326) NOT NULL,
    raw_attributes JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (source_id, source_building_id),
    UNIQUE (source_id, source_object_id)
);
-- 3. Original construction permits
CREATE TABLE IF NOT EXISTS permits (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_id BIGINT NOT NULL REFERENCES data_sources(id),
    source_object_id TEXT NOT NULL,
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
    geom GEOMETRY(Point, 4326),
    raw_attributes JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (source_id, source_object_id)
);
-- 4. Permit-to-building relationships
CREATE TABLE IF NOT EXISTS development_matches (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    permit_id BIGINT NOT NULL REFERENCES permits(id),
    building_id BIGINT NOT NULL REFERENCES buildings(id),
    match_method TEXT NOT NULL,
    confidence TEXT NOT NULL CHECK (confidence IN ('high', 'medium', 'unverified')),
    match_status TEXT NOT NULL CHECK (match_status IN ('trusted', 'needs_review')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (permit_id, building_id)
);
-- Spatial indexes
CREATE INDEX IF NOT EXISTS buildings_geom_idx ON buildings USING GIST (geom);
CREATE INDEX IF NOT EXISTS permits_geom_idx ON permits USING GIST (geom);
-- Common query indexes
CREATE INDEX IF NOT EXISTS buildings_occupancy_idx ON buildings (occupancy_class);
CREATE INDEX IF NOT EXISTS buildings_city_idx ON buildings (city);
CREATE INDEX IF NOT EXISTS permits_issued_at_idx ON permits (issued_at);
CREATE INDEX IF NOT EXISTS permits_class_idx ON permits (permit_class);
CREATE INDEX IF NOT EXISTS permits_contractor_idx ON permits (contractor_name);
CREATE INDEX IF NOT EXISTS permits_neighborhood_idx ON permits (neighborhood);
CREATE INDEX IF NOT EXISTS permits_number_idx ON permits (permit_number);
CREATE INDEX IF NOT EXISTS development_matches_permit_idx ON development_matches (permit_id);
CREATE INDEX IF NOT EXISTS development_matches_building_idx ON development_matches (building_id);
CREATE INDEX IF NOT EXISTS development_matches_status_idx ON development_matches (match_status);
-- Register known source datasets
INSERT INTO data_sources (
        source_key,
        source_name,
        source_url,
        source_layer
    )
VALUES (
        'denver_construction_permits',
        'Denver Commercial Construction Permits',
        'https://services1.arcgis.com/zdB7qR0BtYrg0Xpl/arcgis/rest/services/ODC_DEV_COMMERCIALCONSTPERMIT_P/FeatureServer/317',
        '317'
    ),
    (
        'colorado_building_footprints',
        'Colorado Building Footprints',
        'https://gis.colorado.gov/public/rest/services/OIT/Colorado_State_Basemap/MapServer/0',
        '0'
    ) ON CONFLICT (source_key) DO NOTHING;