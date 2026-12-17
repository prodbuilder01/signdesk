import type { PricingMode } from "./pricing";

type Seed = {
  name: string; category: string; mode: PricingMode; unitLabel?: string;
  retail: number; dealer?: number; corporate?: number; cost?: number;
  roundTo?: number; minArea?: number; minCharge?: number; hsn?: string; gst?: number;
  machine?: string; material?: string; quality?: string; addon?: boolean;
};

/**
 * Starter rate card for a typical Indian signage shop. Every number is an
 * editable example — owners replace them with their own rates in minutes.
 */
export const STARTER_RATE_CARD: Seed[] = [
  // Large-format (10 ft solvent)
  { name: "Star Flex — Standard", category: "Flex", mode: "area", retail: 12, dealer: 8, corporate: 10, cost: 5.5, roundTo: 0.5, minArea: 1, minCharge: 100, hsn: "4911", machine: "Polaris 10ft", material: "Star Flex 280gsm", quality: "Standard (4 pass)" },
  { name: "Star Flex — High Quality", category: "Flex", mode: "area", retail: 18, dealer: 12, corporate: 15, cost: 7, roundTo: 0.5, minArea: 1, minCharge: 150, hsn: "4911", machine: "Polaris 10ft", material: "Star Flex 280gsm", quality: "HQ (8 pass)" },
  { name: "Backlit Flex", category: "Flex", mode: "area", retail: 35, dealer: 25, corporate: 30, cost: 16, roundTo: 0.5, minArea: 1, minCharge: 200, hsn: "4911", machine: "Polaris 10ft", material: "Backlit 440gsm", quality: "HQ (8 pass)" },
  // Vinyl
  { name: "Vinyl Print", category: "Vinyl", mode: "area", retail: 40, dealer: 28, corporate: 34, cost: 18, roundTo: 0.25, minArea: 1, minCharge: 150, hsn: "4911", machine: "Vinyl printer", material: "Glossy vinyl", quality: "720 dpi" },
  { name: "One Way Vision", category: "Vinyl", mode: "area", retail: 55, dealer: 40, corporate: 48, cost: 26, roundTo: 0.25, minArea: 1, hsn: "4911", machine: "Vinyl printer", material: "OWV", quality: "720 dpi" },
  { name: "Vinyl on Sunboard 3mm", category: "Boards", mode: "area", retail: 75, dealer: 55, corporate: 65, cost: 38, roundTo: 0.25, minArea: 1, hsn: "4911", machine: "Vinyl printer", material: "Sunboard 3mm", quality: "720 dpi" },
  // UV
  { name: "UV Print on Foam Board 5mm", category: "UV Print", mode: "area", retail: 90, dealer: 65, corporate: 78, cost: 42, roundTo: 0.25, minArea: 1, hsn: "4911", machine: "UV 6ft", material: "Foam board 5mm", quality: "Standard" },
  { name: "UV Print on Acrylic 3mm", category: "UV Print", mode: "area", retail: 250, dealer: 180, corporate: 220, cost: 120, roundTo: 0.25, minArea: 1, minCharge: 300, hsn: "4911", machine: "UV 6ft", material: "Acrylic 3mm", quality: "Standard" },
  { name: "UV Print on ACP", category: "UV Print", mode: "area", retail: 180, dealer: 130, corporate: 160, cost: 85, roundTo: 0.25, minArea: 1, hsn: "4911", machine: "UV 6ft", material: "ACP 3mm", quality: "Standard" },
  // Finishing add-ons
  { name: "Eyelets / Ringing", category: "Finishing", mode: "perimeter", retail: 2, dealer: 1.5, cost: 0.6, addon: true, hsn: "9989" },
  { name: "Lamination (Matt/Gloss)", category: "Finishing", mode: "area", retail: 15, dealer: 10, cost: 6, roundTo: 0.25, addon: true, hsn: "9989" },
  { name: "Wooden Frame", category: "Finishing", mode: "perimeter", retail: 25, dealer: 18, cost: 12, roundTo: 0.5, addon: true, hsn: "4414" },
  { name: "MS Frame (fabricated)", category: "Fabrication", mode: "perimeter", retail: 60, dealer: 45, cost: 32, roundTo: 0.5, addon: true, hsn: "7308" },
  { name: "Installation / Pasting", category: "Finishing", mode: "area", retail: 5, dealer: 4, cost: 2, addon: true, hsn: "998719", gst: 18 },
  // Fabrication & signage
  { name: "ACP Cladding with Structure", category: "Fabrication", mode: "area", retail: 280, dealer: 230, cost: 170, roundTo: 0.5, minArea: 10, hsn: "7610" },
  { name: "Acrylic Channel Letters (3D)", category: "Fabrication", mode: "length", retail: 350, dealer: 280, cost: 180, minCharge: 1500, hsn: "9405" },
  { name: "Glow Sign Box (single side)", category: "Fabrication", mode: "area", retail: 450, dealer: 360, cost: 260, roundTo: 0.5, minArea: 4, hsn: "9405" },
  { name: "Fabrication Labour", category: "Fabrication", mode: "measure", unitLabel: "hour", retail: 300, dealer: 250, cost: 150, hsn: "998898" },
  // Electrical / LED
  { name: "LED Module (3 LED)", category: "Electrical", mode: "piece", retail: 25, dealer: 20, cost: 12, hsn: "9405" },
  { name: "LED Strip", category: "Electrical", mode: "length", retail: 40, dealer: 32, cost: 18, hsn: "9405" },
  { name: "SMPS / Power Supply", category: "Electrical", mode: "piece", retail: 650, dealer: 550, cost: 420, hsn: "8504" },
  { name: "Electrical Work / Soldering", category: "Electrical", mode: "measure", unitLabel: "hour", retail: 400, dealer: 300, cost: 180, hsn: "998714" },
  { name: "Light Programming (pixel/RGB)", category: "Electrical", mode: "piece", retail: 1500, dealer: 1000, cost: 300, hsn: "998314" },
  // CNC / 3D
  { name: "CNC Router Cutting", category: "CNC & 3D", mode: "measure", unitLabel: "minute", retail: 20, dealer: 15, cost: 8, minCharge: 300, hsn: "998898" },
  { name: "3D Printing — PLA", category: "CNC & 3D", mode: "measure", unitLabel: "gram", retail: 8, dealer: 6, cost: 3, minCharge: 300, hsn: "998898" },
  // Services
  { name: "Site Visit & Measurement", category: "Services", mode: "piece", retail: 500, dealer: 300, corporate: 400, cost: 150, hsn: "998399" },
  { name: "Graphic Design", category: "Services", mode: "piece", retail: 500, dealer: 300, corporate: 400, cost: 100, hsn: "998391" },
  { name: "Transport / Delivery", category: "Services", mode: "piece", retail: 300, dealer: 250, cost: 200, hsn: "996511", gst: 18 },
];

/** What the shop does → which starter categories to load. */
export const SERVICES = [
  { id: "flex", label: "Flex printing", hint: "Large-format solvent / eco-solvent (e.g. 10 ft Polaris)", categories: ["Flex"] },
  { id: "vinyl", label: "Vinyl & sunboard", hint: "Vinyl prints, one-way vision, sunboard mounting", categories: ["Vinyl", "Boards"] },
  { id: "uv", label: "UV printing", hint: "Direct print on acrylic, ACP, foam board", categories: ["UV Print"] },
  { id: "fabrication", label: "Fabrication", hint: "MS frames, ACP cladding, glow sign boxes, letters", categories: ["Fabrication"] },
  { id: "electrical", label: "LED & electrical", hint: "LED modules, strips, SMPS, soldering, light programming", categories: ["Electrical"] },
  { id: "cnc3d", label: "CNC & 3D printing", hint: "Router cutting, 3D printed letters and parts", categories: ["CNC & 3D"] },
  { id: "services", label: "Site visits & design", hint: "Measurement visits, graphic design, delivery", categories: ["Services"] },
] as const;

export function categoriesFor(services: string[]) {
  const cats = new Set<string>(["Finishing"]);
  for (const s of SERVICES) if (services.includes(s.id)) s.categories.forEach((c) => cats.add(c));
  return cats;
}
