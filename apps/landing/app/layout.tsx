import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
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
  metadataBase: new URL("https://thechangingcity-gamma.vercel.app/"),

  title: {
    default: "TheChangingCity | Explore Urban Development",
    template: "%s | TheChangingCity",
  },

  description:
    "Explore how cities grow through interactive maps of buildings, construction permits, and urban development.",

  openGraph: {
    type: "website",
    siteName: "TheChangingCity",
    title: "TheChangingCity | Explore Urban Development",
    description:
      "Explore how cities grow, one building at a time.",
    url: "https://thechangingcity-gamma.vercel.app/",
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
      <body className="min-h-full flex flex-col">
        <Script data-goatcounter="https://highsmithcodes.goatcounter.com/count"
          async src="//gc.zgo.at/count.js"></Script>{children}</body>
    </html>
  );
}
