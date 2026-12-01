
"use client";

import type { FootprintProperties } from "@/types/denver";
import type { MapTheme } from "@/lib/denver/map";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";


type SelectedBuilding = {
    building: FootprintProperties;
    lat: number;
    lng: number;
};

type MapillaryImage = {
    id: string;
    thumb_1024_url?: string;
    captured_at?: number;
    quality_score?: number;
};

type BuildingPanelProps = {
    selected: SelectedBuilding | null;
    onClose: () => void;
    theme: MapTheme;
};

function formatNumber(value: number | null | undefined): string {
    return value != null
        ? Math.round(value).toLocaleString()
        : "Unavailable";
}

function formatCurrency(value: number | null | undefined): string {
    return value != null
        ? new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
        }).format(value)
        : "Unavailable";
}

function formatDate(value: string | null | undefined): string {
    if (!value) return "Unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Unavailable";

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "America/Denver",
    });
}

export default function BuildingPanel({
    selected,
    onClose,
    theme,
}: BuildingPanelProps) {
    const [image, setImage] = useState<MapillaryImage | null>(null);
    const [imageLoading, setImageLoading] = useState(false);

    const dark = theme === "dark";

    const colors = {
        panel: dark ? "bg-[#071525] text-slate-200" : "bg-white text-slate-800",
        border: dark ? "border-slate-800" : "border-slate-200",
        heading: dark ? "text-white" : "text-slate-900",
        secondary: dark ? "text-slate-400" : "text-slate-500",
        muted: dark ? "text-slate-500" : "text-slate-400",
        value: dark ? "text-slate-200" : "text-slate-700",
        card: dark
            ? "border-slate-800 bg-slate-900/50"
            : "border-slate-200 bg-slate-50",
        count: dark
            ? "bg-slate-800 text-slate-400"
            : "bg-slate-100 text-slate-500",
        timeline: dark ? "border-slate-700" : "border-slate-300",
        timelineDot: dark ? "border-[#071525]" : "border-white",
        imageBackground: dark ? "bg-slate-900" : "bg-slate-100",
    };

    const building = selected?.building;

    useEffect(() => {
        setImage(null);

        if (
            !selected ||
            !Number.isFinite(selected.lat) ||
            !Number.isFinite(selected.lng)
        ) {
            setImageLoading(false);
            return;
        }

        const controller = new AbortController();

        async function loadImage() {
            setImageLoading(true);

            try {
                const params = new URLSearchParams({
                    lat: String(selected?.lat),
                    lng: String(selected?.lng),
                });

                const response = await fetch(
                    `/api/mapillary?${params}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Mapillary request failed");
                }

                const data: { images: MapillaryImage[] } =
                    await response.json();

                const bestImage = [...(data.images ?? [])]
                    .filter((image) => image.thumb_1024_url)
                    .sort(
                        (a, b) =>
                            (b.quality_score ?? 0) -
                            (a.quality_score ?? 0)
                    )[0];

                setImage(bestImage ?? null);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                console.error("Mapillary image error:", error);
                setImage(null);
            } finally {
                if (!controller.signal.aborted) {
                    setImageLoading(false);
                }
            }
        }

        loadImage();

        return () => controller.abort();
    }, [selected]);

    if (!building) return null;

    const address =
        building.PROP_ADDR ??
        building.permit_address ??
        "Unknown address";

    const hasPermit = Boolean(building.permitNumber);

    const permits = [...(building.permits ?? [])].sort((a, b) => {
        const dateA = a.issuedAt ? new Date(a.issuedAt).getTime() : 0;
        const dateB = b.issuedAt ? new Date(b.issuedAt).getTime() : 0;

        return dateB - dateA;
    });

    return (
        <aside className={`flex h-full w-full min-w-0 flex-col overflow-y-auto border-l sm:w-[320px] sm:shrink-0 ${colors.panel} ${colors.border}`}>
            {/* Header */}
            <div className={`flex items-center justify-between border-b px-4 py-3 ${colors.border}`}>
                <button
                    onClick={onClose}
                    className={`flex items-center gap-2 text-xs transition ${dark
                        ? "text-slate-300 hover:text-white"
                        : "text-slate-600 hover:text-slate-900"
                        }`}
                    aria-label="Back to map"
                >
                    <span>←</span>
                    Back to map
                </button>

                <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${hasPermit
                        ? "bg-emerald-400/15 text-emerald-500"
                        : dark
                            ? "bg-slate-700 text-slate-300"
                            : "bg-slate-100 text-slate-600"
                        }`}
                >
                    {hasPermit ? "Permit matched" : "Building footprint"}
                </span>
            </div>

            {/* Building imagery */}
            <div className={`relative h-40 min-h-40 shrink-0 overflow-hidden border-b ${colors.border} ${colors.imageBackground}`}>
                {image?.thumb_1024_url ? (
                    <>
                        <img
                            src={image.thumb_1024_url}
                            alt={`Street-level imagery near ${building.PROP_ADDR ?? "building"}`}
                            className="h-full w-full object-cover"
                        />

                        <div className="absolute bottom-0 right-0 bg-black/60 px-2 py-1 text-[10px] text-white">
                            © Mapillary
                        </div>
                    </>
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <p className={`text-xs ${colors.secondary}`}>
                            {imageLoading
                                ? "Finding building imagery..."
                                : "No street imagery available"}
                        </p>
                    </div>
                )}
            </div>

            {/* Building overview */}
            <div className={`border-b p-4 ${colors.border}`}>
                <h2 className={`text-lg font-semibold leading-tight ${colors.heading}`}>
                    {address}
                </h2>

                <p className={`mt-1 text-xs ${colors.secondary}`}>
                    {building.OCC_CLS ?? "Occupancy unavailable"}
                </p>

                <div className={`mt-3 flex items-center gap-2 text-xs ${colors.secondary}`}>
                    <span>⌖</span>
                    <span>
                        {[building.PROP_CITY, building.PROP_ZIP]
                            .filter(Boolean)
                            .join(", ") || "Denver area"}
                    </span>
                </div>
            </div>

            {/* Permit summary */}
            <div className={`grid grid-cols-2 divide-x border-b ${colors.border} ${dark ? "divide-slate-800" : "divide-slate-200"}`}>
                <div className="p-4">
                    <p className={`text-[10px] uppercase tracking-wide ${colors.muted}`}>
                        Reported valuation
                    </p>
                    <p className={`mt-1 text-sm font-semibold ${colors.heading}`}>
                        {formatCurrency(building.valuation)}
                    </p>
                </div>

                <div className="p-4">
                    <p className={`text-[10px] uppercase tracking-wide ${colors.muted}`}>
                        Permit date
                    </p>
                    <p className={`mt-1 text-sm font-semibold ${colors.heading}`}>
                        {formatDate(building.issued_at)}
                    </p>
                </div>
            </div>

            {/* Key details */}
            <div className={`border-b p-4 ${colors.border}`}>
                <h3 className={`mb-4 text-sm font-semibold ${colors.heading}`}>
                    Key Details
                </h3>

                <div className="space-y-3 text-xs">
                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Project type</span>
                        <span className={`text-right ${colors.value}`}>
                            {building.permit_class ?? "Unknown"}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Occupancy</span>
                        <span className={`text-right ${colors.value}`}>
                            {building.OCC_CLS ?? "Unknown"}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Units</span>
                        <span className={colors.value}>
                            {building.units != null
                                ? formatNumber(building.units)
                                : "Unavailable"}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Height</span>
                        <span className={colors.value}>
                            {building.HEIGHT != null
                                ? `${building.HEIGHT.toFixed(1)} m`
                                : "Unavailable"}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Building area</span>
                        <span className={colors.value}>
                            {building.SQFEET != null
                                ? `${formatNumber(building.SQFEET)} sq ft`
                                : "Unavailable"}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Contractor</span>
                        <span className={`max-w-[170px] text-right ${colors.value}`}>
                            {building.contractor_name ?? "Unavailable"}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Permit number</span>
                        <span className={`max-w-[170px] break-all text-right ${colors.value}`}>
                            {building.permitNumber ?? "Unavailable"}
                        </span>
                    </div>

                    <div className="flex justify-between gap-4">
                        <span className={colors.secondary}>Building ID</span>
                        <span className={colors.value}>
                            {building.BUILD_ID ?? "Unavailable"}
                        </span>
                    </div>
                </div>
            </div>

            {/* Permit history */}
            <div className={`border-b p-4 ${colors.border}`}>
                <div className="mb-4 flex items-center justify-between">
                    <h3 className={`text-sm font-semibold ${colors.heading}`}>
                        Permit History
                    </h3>

                    <span className={`rounded-full px-2 py-1 text-[10px] ${colors.count}`}>
                        {permits.length} {permits.length === 1 ? "permit" : "permits"}
                    </span>
                </div>

                {permits.length === 0 ? (
                    <p className={`rounded-lg border p-3 text-xs ${colors.card} ${colors.secondary}`}>
                        No trusted permit history available for this building.
                    </p>
                ) : (
                    <div className="space-y-4">
                        {permits.map((permit, index) => (
                            <div
                                key={`${permit.permitNumber ?? "permit"}-${index}`}
                                className={`relative border-l pl-4 ${colors.timeline}`}
                            >
                                <div className={`absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full border-2 ${colors.timelineDot} bg-sky-400`} />

                                <div className="space-y-2">
                                    <div>
                                        <p className={`text-xs font-semibold ${colors.heading}`}>
                                            {permit.permitClass ?? "Unknown permit type"}
                                        </p>

                                        <p className={`mt-0.5 text-[10px] ${colors.secondary}`}>
                                            {formatDate(permit.issuedAt)}
                                        </p>
                                    </div>

                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex justify-between gap-3">
                                            <span className={colors.muted}>Valuation</span>
                                            <span className={`text-right ${colors.value}`}>
                                                {formatCurrency(permit.valuation)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-3">
                                            <span className={colors.muted}>Contractor</span>
                                            <span className={`max-w-[170px] text-right ${colors.value}`}>
                                                {permit.contractorName ?? "Unavailable"}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-3">
                                            <span className={colors.muted}>Units</span>
                                            <span className={colors.value}>
                                                {permit.units != null
                                                    ? formatNumber(permit.units)
                                                    : "Unavailable"}
                                            </span>
                                        </div>
                                    </div>

                                    <p className={`break-all text-[10px] ${colors.muted}`}>
                                        {permit.permitNumber ?? "Permit number unavailable"}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Data sources */}
            <div className={`mt-auto border-t p-4 ${colors.border}`}>
                <p className={`text-[10px] uppercase tracking-wide ${colors.muted}`}>
                    Data sources
                </p>

                <a
                    href="https://gis.colorado.gov/public/rest/services/OIT/Colorado_State_Basemap/MapServer/0"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-2 block text-xs flex space-x-1 items-center ${colors.secondary} hover:underline`}
                >
                    <span>Colorado Building Footprints</span> <ExternalLink size={12} />
                </a>

                <a
                    href="https://services1.arcgis.com/zdB7qR0BtYrg0Xpl/ArcGIS/rest/services/ODC_DEV_COMMERCIALCONSTPERMIT_P/FeatureServer/317"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-1 block text-xs flex space-x-1 items-center ${colors.secondary} hover:underline`}
                >
                    <span>Denver Construction Permits</span> <ExternalLink size={12} />
                </a>
            </div>
        </aside>
    );
}
