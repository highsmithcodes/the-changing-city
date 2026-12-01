
import type { MapTheme } from "@/lib/denver/map";
import { Sun, Moon } from "lucide-react";

type YearControlProps = {
    minYear: number;
    maxYear: number;
    activeYear: number;
    onYearChange: (year: number) => void;
    permitCount: number;
    addressCount: number;
    footprintCount: number;
    selectedProjectTypes: string[];
    onProjectTypesChange: (types: string[]) => void;
    theme: MapTheme;
    onThemeChange: (theme: MapTheme) => void;
};

const PROJECT_TYPES = [
    "Residential",
    "Commercial",
    "Industrial",
    "Mixed Use",
];

export default function YearControl({
    minYear,
    maxYear,
    activeYear,
    onYearChange,
    permitCount,
    addressCount,
    footprintCount,
    selectedProjectTypes,
    onProjectTypesChange,
    theme,
    onThemeChange,
}: YearControlProps) {
    const dark = theme === "dark";

    const colors = {
        panel: dark ? "bg-[#071525] text-slate-200" : "bg-white text-slate-800",
        border: dark ? "border-slate-800" : "border-slate-200",
        heading: dark ? "text-white" : "text-slate-900",
        secondary: dark ? "text-slate-400" : "text-slate-500",
        muted: dark ? "text-slate-500" : "text-slate-400",
        value: dark ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-900",
        checked: dark ? "text-slate-200" : "text-slate-800",
        unchecked: dark ? "text-slate-400" : "text-slate-500",
        divider: dark ? "divide-slate-800" : "divide-slate-200",
    };

    function toggleProjectType(type: string) {
        const nextTypes = selectedProjectTypes.includes(type)
            ? selectedProjectTypes.filter((item) => item !== type)
            : [...selectedProjectTypes, type];

        onProjectTypesChange(nextTypes);
    }

    const counts = [
        { label: "Permits", value: permitCount },
        { label: "Addresses", value: addressCount },
        { label: "Visible buildings", value: footprintCount },
    ];

    return (
        <aside className={`flex h-full w-full min-w-0 flex-col overflow-y-auto border-r sm:w-[300px] sm:shrink-0 ${colors.panel} ${colors.border}`}>
            {/* Heading */}
            <div className={`border-b px-4 py-4 ${colors.border}`}>
                <div className="flex flex-row items-center justify-between">
                    <h1 className={`text-sm font-semibold ${colors.heading}`}>
                        Explore Denver
                    </h1>
                    <button
                        type="button"
                        onClick={() =>
                            onThemeChange(dark ? "light" : "dark")
                        }
                        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                        className={`rounded  px-3 py-1.5 transition cursor-pointer ${dark
                            ? "border-slate-600 hover:bg-slate-700"
                            : "border-slate-300 hover:bg-slate-100"
                            }`}
                    >
                        {dark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                </div>

                <p className={`mt-1 text-[11px] leading-relaxed ${colors.secondary}`}>
                    See how the city is changing over time.
                </p>


            </div>

            {/* Year control */}
            <section className={`border-b px-4 py-4 ${colors.border}`}>
                <div className="mb-3 flex items-center justify-between">
                    <span className={`text-xs font-medium ${colors.heading}`}>
                        Timeline
                    </span>

                    <span className={`rounded px-2 py-1 text-xs font-semibold ${colors.value}`}>
                        {activeYear}
                    </span>
                </div>

                <input
                    type="range"
                    min={minYear}
                    max={maxYear}
                    step={1}
                    value={activeYear}
                    onChange={(event) =>
                        onYearChange(Number(event.target.value))
                    }
                    className="w-full cursor-pointer accent-sky-500"
                    aria-label="Select development year"
                />

                <div className={`mt-2 flex justify-between text-[10px] ${colors.muted}`}>
                    <span>{minYear}</span>
                    <span>{maxYear}</span>
                </div>
            </section>

            {/* Counts */}
            <section className={`grid grid-cols-3 divide-x border-b ${colors.border} ${colors.divider}`}>
                {counts.map((count) => (
                    <div key={count.label} className="min-w-0 px-2 py-3">
                        <p className={`truncate text-center text-[9px] ${colors.muted}`}>
                            {count.label}
                        </p>

                        <p className={`mt-1 text-center text-sm font-semibold ${colors.heading}`}>
                            {count.value.toLocaleString()}
                        </p>
                    </div>
                ))}
            </section>

            {/* Project type filters */}
            <section className={`border-b px-4 py-4 ${colors.border}`}>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className={`text-xs font-semibold ${colors.heading}`}>
                        Project Type
                    </h2>

                    <button
                        type="button"
                        onClick={() => onProjectTypesChange([])}
                        className="text-[10px] text-sky-500 transition hover:text-sky-400"
                    >
                        Clear
                    </button>
                </div>

                <div className="space-y-3">
                    {PROJECT_TYPES.map((type) => {
                        const checked =
                            selectedProjectTypes.includes(type);

                        return (
                            <label
                                key={type}
                                className="flex cursor-pointer items-center gap-2 text-xs"
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleProjectType(type)}
                                    className="h-3.5 w-3.5 cursor-pointer accent-sky-500"
                                />

                                <span className={checked ? colors.checked : colors.unchecked}>
                                    {type}
                                </span>
                            </label>
                        );
                    })}
                </div>
            </section>

            {/* Future filters */}
            <section className="px-4 py-4">
                <h2 className={`text-xs font-semibold ${colors.heading}`}>
                    Location
                </h2>

                <p className={`mt-2 text-[11px] leading-relaxed ${colors.muted}`}>
                    Neighborhood filtering is coming next.
                </p>
            </section>
        </aside>
    );
}
