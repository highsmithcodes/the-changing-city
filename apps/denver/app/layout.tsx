
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "maplibre-gl/dist/maplibre-gl.css";
import Providers from "./providers";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://denver-thechangingcity.vercel.app/"),
  title: {
    default: "Denver Building & Development Explorer",
    template: "%s | TheChangingCity",
  },
  description:
    "Explore Denver's buildings, construction permits, and urban development through an interactive map.",
  openGraph: {
    type: "website",
    siteName: "TheChangingCity",
    title: "Denver Building & Development Explorer",
    description:
      "Explore Denver's buildings, construction permits, and urban development through an interactive map.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Script data-goatcounter="https://highsmithcodes.goatcounter.com/count"
          async src="//gc.zgo.at/count.js"></Script>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
