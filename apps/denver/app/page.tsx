import { Metadata } from "next";
import DenverMap from "./components/DenverMap";

export const metadata: Metadata = {
  title: "Explore Denver's Changing Cityscape",
  description:
    "Explore Denver's buildings, construction permits, and development history on an interactive 3D map.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Explore Denver's Changing Cityscape",
    description:
      "See how Denver is changing through building footprints, construction permits, and development history.",
    url: "/",
  },
};

export default function Home() {
  return (
    <DenverMap />
  );
}
