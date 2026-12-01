
import { create } from "zustand";

import type { FootprintProperties } from "@/types/denver";
import type { MapTheme } from "@/lib/denver/map";

export type SelectedBuilding = {
    building: FootprintProperties;
    lat: number;
    lng: number;
};

type MapStore = {
    theme: MapTheme;
    selectedYear: number | null;
    selectedProjectTypes: string[];
    selectedBuilding: SelectedBuilding | null;

    setTheme: (theme: MapTheme) => void;
    setSelectedYear: (year: number | null) => void;
    setSelectedProjectTypes: (types: string[]) => void;
    setSelectedBuilding: (building: SelectedBuilding | null) => void;
};

export const useMapStore = create<MapStore>((set) => ({
    theme: "light",
    selectedYear: null,
    selectedProjectTypes: [],
    selectedBuilding: null,

    setTheme: (theme) => set({ theme }),
    setSelectedYear: (selectedYear) => set({ selectedYear }),
    setSelectedProjectTypes: (selectedProjectTypes) =>
        set({ selectedProjectTypes }),
    setSelectedBuilding: (selectedBuilding) =>
        set({ selectedBuilding }),
}));
