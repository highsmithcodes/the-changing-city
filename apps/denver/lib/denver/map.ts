
import {
    Map,
    Popup,
    setWorkerUrl,
} from "maplibre-gl";

import type {
    PermitProperties,
    FootprintProperties,
} from "../../types/denver";

export type MapTheme = "light" | "dark";

const MAP_STYLES: Record<MapTheme, string> = {
    light: "https://tiles.openfreemap.org/styles/liberty",
    dark: "https://tiles.openfreemap.org/styles/dark",
};

// Keep track of selected buildings across style changes.
const selectedBuildingIds = new WeakMap<Map, string | number>();

export function createDenverMap(
    container: HTMLDivElement,
    onLoad: (map: Map) => void
): Map {
    setWorkerUrl(
        new URL(
            "maplibre-gl/dist/maplibre-gl-worker.mjs",
            import.meta.url
        ).toString()
    );

    const map = new Map({
        container,
        style: MAP_STYLES.light,
        center: [-104.9903, 39.7392],
        zoom: 15,
        pitch: 55,
        bearing: -15,
    });

    map.on("load", () => {
        addMapSources(map);
        addMapLayers(map);
        addMapInteractions(map);

        onLoad(map);
    });

    return map;
}

export function setDenverMapTheme(
    map: Map,
    theme: MapTheme,
    onStyleReady?: () => void
): void {
    map.once("style.load", () => {
        addMapSources(map);
        addMapLayers(map);

        onStyleReady?.();
    });

    map.setStyle(MAP_STYLES[theme]);
}

function addMapSources(map: Map): void {
    map.addSource("permits", {
        type: "geojson",
        data: {
            type: "FeatureCollection",
            features: [],
        },
    });

    map.addSource("footprints", {
        type: "geojson",
        data: {
            type: "FeatureCollection",
            features: [],
        },
        promoteId: "buildingId",
    });
}

function addMapLayers(map: Map): void {
    map.addLayer({
        id: "building-footprints",
        type: "fill-extrusion",
        source: "footprints",
        paint: {
            "fill-extrusion-height": [
                "+",
                [
                    "coalesce",
                    ["to-number", ["get", "HEIGHT"]],
                    100,
                ],
                40,
            ],

            "fill-extrusion-base": 0,

            "fill-extrusion-color": [
                "case",
                ["==", ["get", "permitYear"], null],
                "#94a3b8",

                ["<=", ["get", "permitYear"], 2015], "#64748b",
                ["<=", ["get", "permitYear"], 2020], "#3b82f6",
                ["<=", ["get", "permitYear"], 2023], "#f59e0b",
                "#ef4444",
            ],

            "fill-extrusion-opacity": 1,
        },
    });

    // Selected building fill.
    map.addLayer({
        id: "building-selection-fill",
        type: "fill",
        source: "footprints",
        paint: {
            "fill-color": "#38bdf8",
            "fill-opacity": [
                "case",
                ["boolean", ["feature-state", "selected"], false],
                0.35,
                0,
            ],
        },
    });

    // Selected building outline.
    map.addLayer({
        id: "building-selection",
        type: "line",
        source: "footprints",
        paint: {
            "line-color": "#38bdf8",
            "line-width": 3,
            "line-opacity": [
                "case",
                ["boolean", ["feature-state", "selected"], false],
                1,
                0,
            ],
        },
    });
}

function addMapInteractions(map: Map): void {
    let selectedBuildingId: string | number | null = null;

    map.on("click", "permit-points", (event) => {
        const feature = event.features?.[0];
        if (!feature) return;

        const properties = feature.properties as PermitProperties;

        new Popup()
            .setLngLat(event.lngLat)
            .setHTML(`
                <strong>${escapeHtml(properties.address ?? "Unknown address")}</strong>
                <p>Permit: ${escapeHtml(properties.permitNumber)}</p>
                <p>Type: ${escapeHtml(properties.permitClass ?? "Unknown")}</p>
            `)
            .addTo(map);
    });

    map.on("click", "building-footprints", (event) => {
        const feature = event.features?.[0];
        if (!feature || feature.id == null) return;

        if (selectedBuildingId !== null) {
            map.setFeatureState(
                { source: "footprints", id: selectedBuildingId },
                { selected: false }
            );
        }

        selectedBuildingId = feature.id;

        selectedBuildingIds.set(map, selectedBuildingId);

        map.setFeatureState(
            { source: "footprints", id: selectedBuildingId },
            { selected: true }
        );

        const properties = feature.properties as FootprintProperties;

        window.dispatchEvent(
            new CustomEvent("building-selected", {
                detail: {
                    building: properties,
                    lat: event.lngLat.lat,
                    lng: event.lngLat.lng,
                },
            })
        );
    });

    map.on("mouseenter", "building-footprints", () => {
        map.getCanvas().style.cursor = "pointer";
    });

    map.on("mouseleave", "building-footprints", () => {
        map.getCanvas().style.cursor = "";
    });
}

export function restoreSelectedBuilding(map: Map): void {
    const selectedId = selectedBuildingIds.get(map);

    if (selectedId === undefined) return;

    map.setFeatureState(
        { source: "footprints", id: selectedId },
        { selected: true }
    );
}

function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
        };

        return entities[char];
    });
}
