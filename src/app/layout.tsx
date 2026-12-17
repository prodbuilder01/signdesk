import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "PrintFlow — Quoting & GST billing for flex, signage and print shops",
    template: "%s · PrintFlow",
  },
  description:
    "Quote any flex, vinyl, UV, fabrication, LED or 3D job in seconds. Rate card by material, machine and quality, dealer pricing, GST invoices, UPI collection and WhatsApp sharing — built by a print shop, for print shops.",
  applicationName: "PrintFlow",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#2a56e0" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
