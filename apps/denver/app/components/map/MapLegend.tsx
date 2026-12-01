
import type { MapTheme } from "@/lib/denver/map";

const legendItems = [
    { color: "#64748b", label: "2015 and earlier" },
    { color: "#3b82f6", label: "2016–2020" },
    { color: "#f59e0b", label: "2021–2023" },
    { color: "#ef4444", label: "2024 onward" },
];

type MapLegendProps = {
    theme: MapTheme;
};

export default function MapLegend({ theme }: MapLegendProps) {
    const dark = theme === "dark";

    return (
        <div
            className={`absolute bottom-5 left-[310px] z-10 w-max max-w-[calc(100%-2rem)] rounded-lg border p-4 shadow-xl backdrop-blur-md ${dark
                ? "border-white/10 bg-gray-950/85"
                : "border-slate-200 bg-white/90"
                }`}
        >
            <div className="flex flex-wrap items-center gap-3">
                {legendItems.map((item) => (
                    <div
                        key={item.label}
                        className="flex items-center gap-2.5"
                    >
                        <span
                            className="h-3 w-3 shrink-0 rounded-sm"
                            style={{ backgroundColor: item.color }}
                        />

                        <span
                            className={`text-sm ${dark ? "text-gray-200" : "text-slate-700"
                                }`}
                        >
                            {item.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
