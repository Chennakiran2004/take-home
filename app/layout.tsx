import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "MedDirectory India — Medicine Information Directory",
    template: "%s | MedDirectory India",
  },
  description:
    "Search the official FDA drug label database for medicine warnings, dosage, active ingredients, and find common Indian brand equivalents.",
  robots: { index: true, follow: true },
  other: {
    "geo.region": "IN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${inter.className} min-h-full flex flex-col bg-[#FAFAFA]`}>{children}</body>
    </html>
  );
}
