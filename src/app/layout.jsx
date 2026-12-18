import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: {
    default: "PrintFlow — Quoting & GST billing for flex, signage and print shops",
    template: "%s · PrintFlow",
  },
  description:
    "Quote any flex, vinyl, UV, fabrication, LED or 3D job in seconds. Rate card by material, machine and quality, dealer pricing, GST invoices, UPI collection and WhatsApp sharing — built by a print shop, for print shops.",
  applicationName: "PrintFlow",
  manifest: "/manifest.webmanifest",
};

export const viewport = { themeColor: "#2a56e0" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans" suppressHydrationWarning>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
