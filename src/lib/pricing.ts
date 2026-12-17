/**
 * PrintFlow pricing engine.
 *
 * Pure, dependency-free functions that turn a rate card + customer tier + line
 * inputs into a fully priced, GST-ready document. Everything that touches money
 * goes through here so quotes and invoices can never disagree.
 */

export const TIERS = ["retail", "dealer", "corporate"] as const;
export type Tier = (typeof TIERS)[number];
export const TIER_LABELS: Record<Tier, string> = {
  retail: "Walk-in / Retail",
  dealer: "Dealer / Agency",
  corporate: "Corporate / Regular",
};

/**
 * How a product is charged.
 * - area:      per sq ft of each piece (flex, vinyl, boards)
 * - perimeter: per running ft around each piece (frames, eyelets, edge beading)
 * - length:    per running ft of the width input (channel letters strip, LED strip)
 * - piece:     per piece / per job (site visit, design, LED module)
 * - measure:   per custom measured unit (hours, grams, minutes)
 */
export const PRICING_MODES = ["area", "perimeter", "length", "piece", "measure"] as const;
export type PricingMode = (typeof PRICING_MODES)[number];

export const DIM_UNITS = ["ft", "in", "mm", "cm", "m"] as const;
export type DimUnit = (typeof DIM_UNITS)[number];

const TO_FEET: Record<DimUnit, number> = {
  ft: 1,
  in: 1 / 12,
  mm: 1 / 304.8,
  cm: 1 / 30.48,
  m: 1 / 0.3048,
};

export interface Product {
  id: string;
  name: string;
  category: string;
  mode: PricingMode;
  /** Label for the unit in "measure" mode, e.g. "hour", "gram". */
  unitLabel?: string;
  rates: Partial<Record<Tier, number>> & { retail: number };
  /** Your cost per unit (material + ink + labour) for margin tracking. */
  cost?: number;
  /** Round each dimension UP to this many feet (e.g. 0.5). 0 = exact. */
  roundTo?: number;
  /** Minimum chargeable sq ft per piece (area mode). */
  minArea?: number;
  /** Minimum amount for the whole line. */
  minCharge?: number;
  hsn?: string;
  gstRate?: number;
  machine?: string;
  material?: string;
  quality?: string;
}

export interface LineInput {
  productId: string;
  description?: string;
  width?: number;
  height?: number;
  unit?: DimUnit;
  qty?: number;
  /** Used for "measure" mode (hours, grams …). */
  measure?: number;
  /** Optional finishing / add-on products applied to this line. */
  addonIds?: string[];
  /** Manual rate override (per unit). */
  rateOverride?: number;
  /** Extra line discount percentage. */
  discountPct?: number;
}

export interface PricedComponent {
  productId: string;
  name: string;
  mode: PricingMode;
  quantity: number; // chargeable units (sqft, rft, pcs, hours …)
  unitLabel: string;
  rate: number;
  amount: number;
  cost: number;
  hsn?: string;
  gstRate: number;
  minChargeApplied: boolean;
}

export interface PricedLine {
  input: LineInput;
  title: string;
  description?: string;
  sizeLabel?: string;
  qty: number;
  areaPerPiece?: number;
  components: PricedComponent[];
  gross: number;
  discountPct: number;
  discount: number;
  taxable: number;
  cost: number;
  error?: string;
}

export interface DocTotals {
  subtotal: number;
  lineDiscounts: number;
  extraDiscount: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  taxByRate: { rate: number; taxable: number; tax: number }[];
  roundOff: number;
  total: number;
  cost: number;
  margin: number;
  marginPct: number;
}

export interface PricingContext {
  tier: Tier;
  customerDiscountPct?: number;
  /** true when seller state == place of supply → CGST+SGST, else IGST. */
  intraState: boolean;
  defaultGstRate?: number;
}

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function toFeet(value: number, unit: DimUnit = "ft") {
  return value * TO_FEET[unit];
}

/** Round up to the nearest step, tolerating float noise (e.g. 3.0000001 → 3). */
export function roundUp(value: number, step?: number) {
  if (!step || step <= 0) return value;
  const n = value / step;
  return Math.ceil(n - 1e-9) * step;
}

export function rateFor(product: Product, tier: Tier) {
  const r = product.rates[tier];
  return typeof r === "number" && r > 0 ? r : product.rates.retail;
}

function unitLabelFor(p: Product) {
  switch (p.mode) {
    case "area":
      return "sq ft";
    case "perimeter":
    case "length":
      return "rft";
    case "piece":
      return "pc";
    case "measure":
      return p.unitLabel || "unit";
  }
}

function fmtDim(n: number) {
  return Number.isInteger(n) ? String(n) : String(round2(n));
}

function priceComponent(
  p: Product,
  ctx: PricingContext,
  geo: { wFt: number; hFt: number; qty: number; measure: number },
  rateOverride?: number,
): PricedComponent {
  const w = roundUp(geo.wFt, p.roundTo);
  const h = roundUp(geo.hFt, p.roundTo);
  let quantity = 0;
  switch (p.mode) {
    case "area": {
      const per = Math.max(w * h, p.minArea ?? 0);
      quantity = per * geo.qty;
      break;
    }
    case "perimeter":
      quantity = 2 * (w + h) * geo.qty;
      break;
    case "length":
      quantity = w * geo.qty;
      break;
    case "piece":
      quantity = geo.qty;
      break;
    case "measure":
      quantity = geo.measure * Math.max(geo.qty, 1);
      break;
  }
  quantity = round2(quantity);
  const rate = rateOverride ?? rateFor(p, ctx.tier);
  let amount = round2(quantity * rate);
  let minChargeApplied = false;
  if (p.minCharge && amount > 0 && amount < p.minCharge) {
    amount = p.minCharge;
    minChargeApplied = true;
  }
  return {
    productId: p.id,
    name: p.name,
    mode: p.mode,
    quantity,
    unitLabel: unitLabelFor(p),
    rate,
    amount,
    cost: round2(quantity * (p.cost ?? 0)),
    hsn: p.hsn,
    gstRate: p.gstRate ?? ctx.defaultGstRate ?? 18,
    minChargeApplied,
  };
}

export function priceLine(
  input: LineInput,
  catalog: Map<string, Product> | Product[],
  ctx: PricingContext,
): PricedLine {
  const map = Array.isArray(catalog) ? new Map(catalog.map((p) => [p.id, p])) : catalog;
  const product = map.get(input.productId);
  const qty = Math.max(0, input.qty ?? 1);
  const blank: PricedLine = {
    input,
    title: product?.name ?? "Unknown item",
    description: input.description,
    qty,
    components: [],
    gross: 0,
    discountPct: 0,
    discount: 0,
    taxable: 0,
    cost: 0,
  };
  if (!product) return { ...blank, error: "Item not found in rate card" };

  const unit = input.unit ?? "ft";
  const wFt = toFeet(Math.max(0, input.width ?? 0), unit);
  const hFt = toFeet(Math.max(0, input.height ?? 0), unit);
  const needsSize = product.mode === "area" || product.mode === "perimeter";
  if (needsSize && (wFt <= 0 || hFt <= 0)) return { ...blank, error: "Enter width and height" };
  if (product.mode === "length" && wFt <= 0) return { ...blank, error: "Enter length" };
  if (product.mode === "measure" && !(input.measure && input.measure > 0))
    return { ...blank, error: `Enter ${product.unitLabel || "quantity"}` };
  if (qty <= 0) return { ...blank, error: "Quantity must be at least 1" };

  const geo = { wFt, hFt, qty, measure: input.measure ?? 0 };
  const components = [priceComponent(product, ctx, geo, input.rateOverride)];
  for (const id of input.addonIds ?? []) {
    const addon = map.get(id);
    if (!addon) continue;
    // Add-ons that need geometry are skipped when the base line has none.
    if ((addon.mode === "area" || addon.mode === "perimeter") && (wFt <= 0 || hFt <= 0)) continue;
    if (addon.mode === "measure") continue;
    components.push(priceComponent(addon, ctx, geo));
  }

  const gross = round2(components.reduce((s, c) => s + c.amount, 0));
  const discountPct = Math.min(100, Math.max(0, (input.discountPct ?? 0) + (ctx.customerDiscountPct ?? 0)));
  const discount = round2((gross * discountPct) / 100);
  const sizeLabel = needsSize || product.mode === "length"
    ? product.mode === "length"
      ? `${fmtDim(input.width ?? 0)} ${unit}`
      : `${fmtDim(input.width ?? 0)} × ${fmtDim(input.height ?? 0)} ${unit}`
    : undefined;

  return {
    ...blank,
    sizeLabel,
    areaPerPiece: needsSize ? round2(components[0].quantity / qty) : undefined,
    components,
    gross,
    discountPct,
    discount,
    taxable: round2(gross - discount),
    cost: round2(components.reduce((s, c) => s + c.cost, 0)),
  };
}

export function computeTotals(
  lines: PricedLine[],
  ctx: PricingContext,
  extraDiscount = 0,
): DocTotals {
  const subtotal = round2(lines.reduce((s, l) => s + l.gross, 0));
  const lineDiscounts = round2(lines.reduce((s, l) => s + l.discount, 0));
  const preExtra = round2(subtotal - lineDiscounts);
  const extra = round2(Math.min(Math.max(0, extraDiscount), preExtra));
  const factor = preExtra > 0 ? (preExtra - extra) / preExtra : 0;

  // Allocate tax per GST rate, spreading the document discount proportionally.
  const byRate = new Map<number, number>();
  for (const l of lines) {
    if (l.gross <= 0) continue;
    const lineFactor = l.gross > 0 ? l.taxable / l.gross : 0;
    for (const c of l.components) {
      const taxable = c.amount * lineFactor * factor;
      byRate.set(c.gstRate, (byRate.get(c.gstRate) ?? 0) + taxable);
    }
  }
  const taxByRate = [...byRate.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([rate, taxable]) => ({ rate, taxable: round2(taxable), tax: round2((taxable * rate) / 100) }));

  const taxable = round2(preExtra - extra);
  const totalTax = round2(taxByRate.reduce((s, t) => s + t.tax, 0));
  let cgst = 0,
    sgst = 0,
    igst = 0;
  if (ctx.intraState) {
    cgst = round2(totalTax / 2);
    sgst = round2(totalTax - cgst);
  } else {
    igst = totalTax;
  }
  const exact = round2(taxable + totalTax);
  const total = Math.round(exact);
  const cost = round2(lines.reduce((s, l) => s + l.cost, 0));
  const margin = round2(taxable - cost);
  return {
    subtotal,
    lineDiscounts,
    extraDiscount: extra,
    taxable,
    cgst,
    sgst,
    igst,
    taxByRate,
    roundOff: round2(total - exact),
    total,
    cost,
    margin,
    marginPct: taxable > 0 ? round2((margin / taxable) * 100) : 0,
  };
}

export function priceDocument(
  inputs: LineInput[],
  catalog: Product[],
  ctx: PricingContext,
  extraDiscount = 0,
) {
  const map = new Map(catalog.map((p) => [p.id, p]));
  const lines = inputs.map((i) => priceLine(i, map, ctx));
  return { lines, totals: computeTotals(lines, ctx, extraDiscount) };
}

// ---------- Formatting helpers ----------

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
export const formatINR = (n: number) => inr.format(n);

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`;
}
function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? `${ONES[h]} Hundred` : "", r ? twoDigits(r) : ""].filter(Boolean).join(" ");
}

/** Indian numbering system: 1,23,45,678 → "One Crore Twenty Three Lakh …" */
export function amountInWords(amount: number): string {
  const rupees = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - rupees) * 100);
  if (rupees === 0 && paise === 0) return "Rupees Zero Only";
  const parts: string[] = [];
  let n = rupees;
  const crore = Math.floor(n / 1e7);
  n %= 1e7;
  const lakh = Math.floor(n / 1e5);
  n %= 1e5;
  const thousand = Math.floor(n / 1e3);
  n %= 1e3;
  if (crore) parts.push(`${crore >= 100 ? threeDigits(crore) : twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (n) parts.push(threeDigits(n));
  let out = `Rupees ${parts.join(" ")}`;
  if (paise) out += ` and ${twoDigits(paise)} Paise`;
  return `${out} Only`;
}

export const INDIAN_STATES: { code: string; name: string }[] = [
  ["01", "Jammu & Kashmir"], ["02", "Himachal Pradesh"], ["03", "Punjab"], ["04", "Chandigarh"],
  ["05", "Uttarakhand"], ["06", "Haryana"], ["07", "Delhi"], ["08", "Rajasthan"], ["09", "Uttar Pradesh"],
  ["10", "Bihar"], ["11", "Sikkim"], ["12", "Arunachal Pradesh"], ["13", "Nagaland"], ["14", "Manipur"],
  ["15", "Mizoram"], ["16", "Tripura"], ["17", "Meghalaya"], ["18", "Assam"], ["19", "West Bengal"],
  ["20", "Jharkhand"], ["21", "Odisha"], ["22", "Chhattisgarh"], ["23", "Madhya Pradesh"], ["24", "Gujarat"],
  ["26", "Dadra & Nagar Haveli and Daman & Diu"], ["27", "Maharashtra"], ["29", "Karnataka"], ["30", "Goa"],
  ["31", "Lakshadweep"], ["32", "Kerala"], ["33", "Tamil Nadu"], ["34", "Puducherry"],
  ["35", "Andaman & Nicobar"], ["36", "Telangana"], ["37", "Andhra Pradesh"], ["38", "Ladakh"],
].map(([code, name]) => ({ code, name }));

export const stateName = (code?: string | null) =>
  INDIAN_STATES.find((s) => s.code === code)?.name ?? "";

/** First two digits of a GSTIN are the state code. */
export function stateFromGstin(gstin?: string | null) {
  const m = gstin?.trim().match(/^(\d{2})[A-Z0-9]{13}$/i);
  return m ? m[1] : undefined;
}
