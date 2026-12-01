
"use client";

import { useEffect, useState } from "react";

import type {
    Map as MapLibreMap,
    GeoJSONSource,
    FilterSpecification,
    ExpressionSpecification,
} from "maplibre-gl";

import MapCanvas from "./map/MapCanvas";
import YearControl from "./map/YearControl";
import BuildingPanel from "./map/BuildingPanel";
import MapLegend from "./map/MapLegend";

import type { Permit } from "../../types/denver";

import {
    getPermitYears,
    getVisiblePermits,
    toPermitGeoJSON,
} from "../../lib/denver/permits";

import {
    setDenverMapTheme,
    restoreSelectedBuilding,
    type MapTheme,
} from "../../lib/denver/map";

import {
    useMapStore,
    type SelectedBuilding,
} from "@/stores/map.store";

import {
    useBuildings,
    type BuildingBounds,
} from "@/hooks/use-buildings";

export default function DenverMap() {
    const [map, setMap] = useState<MapLibreMap | null>(null);
    const [permits, setPermits] = useState<Permit[]>([]);
    const [styleVersion, setStyleVersion] = useState(0);
    const [bounds, setBounds] = useState<BuildingBounds | null>(null);

    const theme = useMapStore((state) => state.theme);
    const setTheme = useMapStore((state) => state.setTheme);

    const selectedYear = useMapStore((state) => state.selectedYear);
    const setSelectedYear = useMapStore((state) => state.setSelectedYear);

    const selectedProjectTypes = useMapStore(
        (state) => state.selectedProjectTypes
    );
    const setSelectedProjectTypes = useMapStore(
        (state) => state.setSelectedProjectTypes
    );

    const selectedBuilding = useMapStore(
        (state) => state.selectedBuilding
    );
    const setSelectedBuilding = useMapStore(
        (state) => state.setSelectedBuilding
    );

    const {
        data: buildings,
        error: buildingsError,
    } = useBuildings(bounds);

    const footprintCount = buildings?.features.length ?? 0;

    // Switch map theme.
    function handleThemeChange(nextTheme: MapTheme) {
        if (!map || nextTheme === theme) return;

        setDenverMapTheme(map, nextTheme, () => {
            setStyleVersion((version) => version + 1);
        });

        setTheme(nextTheme);
    }

    // Load permit data.
    useEffect(() => {
        async function loadPermits() {
            const response = await fetch("/api/permits");

            if (!response.ok) {
                throw new Error("Failed to load permits");
            }

            const data: Permit[] = await response.json();

            setPermits(data);
        }

        loadPermits().catch(console.error);
    }, []);

    // Calculate available years.
    const years = getPermitYears(permits);

    const minYear = years.length
        ? Math.min(...years)
        : 2011;

    const maxYear = years.length
        ? Math.max(...years)
        : 2026;

    const activeYear = selectedYear ?? maxYear;

    // Get permits for the selected year.
    const visiblePermits = getVisiblePermits(
        permits,
        activeYear
    );

    // Update permit source.
    useEffect(() => {
        if (!map) return;

        const source = map.getSource("permits") as
            | GeoJSONSource
            | undefined;

        if (!source) return;

        source.setData(toPermitGeoJSON(visiblePermits));
    }, [map, visiblePermits, styleVersion]);

    // Track current map bounds.
    useEffect(() => {
        if (!map) return;

        const currentMap = map;

        function updateBounds() {
            const mapBounds = currentMap.getBounds();

            setBounds({
                west: mapBounds.getWest(),
                south: mapBounds.getSouth(),
                east: mapBounds.getEast(),
                north: mapBounds.getNorth(),
            });
        }

        map.on("moveend", updateBounds);
        updateBounds();

        return () => {
            map.off("moveend", updateBounds);
        };
    }, [map]);

    // Update footprint source when query data changes.
    useEffect(() => {
        if (!map || !buildings) return;

        const source = map.getSource("footprints") as
            | GeoJSONSource
            | undefined;

        if (!source) return;

        source.setData(buildings);
        restoreSelectedBuilding(map);

        console.log("Buildings loaded:", buildings.metadata);
    }, [map, buildings, styleVersion]);

    // Log building API errors.
    useEffect(() => {
        if (buildingsError) {
            console.error("Failed to load buildings:", buildingsError);
        }
    }, [buildingsError]);

    // Filter buildings by project type and year.
    useEffect(() => {
        if (!map) return;

        const filters: (boolean | ExpressionSpecification)[] = [];

        if (selectedProjectTypes.length) {
            filters.push([
                "in",
                ["downcase", ["to-string", ["get", "OCC_CLS"]]],
                [
                    "literal",
                    selectedProjectTypes.map((type) => type.toLowerCase()),
                ],
            ]);
        }

        filters.push([
            "any",
            ["==", ["get", "permitYear"], null],
            ["<=", ["get", "permitYear"], activeYear],
        ]);

        const filter: FilterSpecification = [
            "all",
            ...filters,
        ];

        map.setFilter("building-footprints", filter);
        map.setFilter("building-selection", filter);
    }, [map, selectedProjectTypes, activeYear, styleVersion]);

    // Listen for building selection.
    useEffect(() => {
        const handleBuildingSelected = (event: Event) => {
            const customEvent =
                event as CustomEvent<SelectedBuilding>;

            setSelectedBuilding(customEvent.detail);
        };

        window.addEventListener(
            "building-selected",
            handleBuildingSelected
        );

        return () => {
            window.removeEventListener(
                "building-selected",
                handleBuildingSelected
            );
        };
    }, [setSelectedBuilding]);

    // Calculate address count.
    const addressCount = visiblePermits.filter(
        (permit) => Boolean(permit.attributes.ADDRESS)
    ).length;

    return (
        <div
            style={{
                position: "relative",
                height: "100vh",
                display: "flex",
            }}
        >
            <MapLegend theme={theme} />

            <YearControl
                minYear={minYear}
                maxYear={maxYear}
                activeYear={activeYear}
                onYearChange={setSelectedYear}
                permitCount={visiblePermits.length}
                addressCount={addressCount}
                footprintCount={footprintCount}
                selectedProjectTypes={selectedProjectTypes}
                onProjectTypesChange={setSelectedProjectTypes}
                theme={theme}
                onThemeChange={handleThemeChange}
            />

            <MapCanvas onReady={setMap} />

            <BuildingPanel
                selected={selectedBuilding}
                onClose={() => setSelectedBuilding(null)}
                theme={theme}
            />
        </div>
    );
}
