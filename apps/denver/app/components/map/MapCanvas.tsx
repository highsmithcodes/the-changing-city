
"use client";

import { useEffect, useRef } from "react";

import type { Map } from "maplibre-gl";

import { createDenverMap } from "../../../lib/denver/map";

type MapCanvasProps = {
    onReady: (map: Map) => void;
};

export default function MapCanvas({ onReady }: MapCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) return;

        const map = createDenverMap(container, onReady);

        return () => {
            map.remove();
        };
    }, [onReady]);

    return (
        <div
            ref={containerRef}
            style={{
                width: "100%",
                height: "100%",
            }}
        />
    );
}
