import { describe, expect, it } from "vitest";
import {
  applyRounding, amountInWords, computeTotals, priceDocument, priceLine, roundUp, stateFromGstin, toFeet } from "../pricing";

const catalog = [
  {
    id: "flex",
    name: "Star Flex 360dpi",
    category: "Flex",
    mode: "area",
    rates: { retail: 12, dealer: 8 },
    cost: 5.5,
    roundTo: 0.5,
    minArea: 1,
    gstRate: 18,
  },
  {
    id: "eyelet",
    name: "Eyelets",
    category: "Finishing",
    mode: "perimeter",
    rates: { retail: 2, dealer: 1.5 },
    gstRate: 18,
  },
  {
    id: "frame",
    name: "MS Frame",
    category: "Fabrication",
    mode: "perimeter",
    rates: { retail: 60 },
    cost: 40,
    gstRate: 18,
  },
  {
    id: "visit",
    name: "Site visit",
    category: "Services",
    mode: "piece",
    rates: { retail: 500, dealer: 300 },
    gstRate: 18,
  },
  {
    id: "print3d",
    name: "3D print PLA",
    category: "3D",
    mode: "measure",
    unitLabel: "gram",
    rates: { retail: 8 },
    minCharge: 300,
    gstRate: 18,
  },
  { id: "led", name: "LED strip", category: "Electrical", mode: "length", rates: { retail: 40 }, gstRate: 18 },
  { id: "book", name: "Printed book", category: "Other", mode: "piece", rates: { retail: 100 }, gstRate: 5 },
];
const retail = { tier: "retail", intraState: true };
const dealer = { tier: "dealer", intraState: true };

describe("units & rounding", () => {
  it("converts units to feet", () => {
    expect(toFeet(12, "in")).toBeCloseTo(1);
    expect(toFeet(304.8, "mm")).toBeCloseTo(1);
    expect(toFeet(1, "m")).toBeCloseTo(3.28084, 4);
  });
  it("rounds up to step without float noise", () => {
    expect(roundUp(3.0000000001, 0.5)).toBe(3);
    expect(roundUp(3.1, 0.5)).toBe(3.5);
    expect(roundUp(3.1, 0)).toBe(3.1);
  });
});

describe("priceLine", () => {
  it("prices flex by area with tier rate", () => {
    const l = priceLine({ productId: "flex", width: 10, height: 4, qty: 2 }, catalog, retail);
    expect(l.components[0].quantity).toBe(80);
    expect(l.gross).toBe(960);
    const d = priceLine({ productId: "flex", width: 10, height: 4, qty: 2 }, catalog, dealer);
    expect(d.gross).toBe(640);
  });
  it("rounds dimensions up and converts inches", () => {
    // 50in x 26in = 4.1667ft x 2.1667ft → 4.5 x 2.5 = 11.25 sqft
    const l = priceLine({ productId: "flex", width: 50, height: 26, unit: "in" }, catalog, retail);
    expect(l.components[0].quantity).toBe(11.25);
    expect(l.gross).toBe(135);
  });
  it("applies min area per piece", () => {
    const l = priceLine({ productId: "flex", width: 6, height: 6, unit: "in", qty: 10 }, catalog, retail);
    expect(l.components[0].quantity).toBe(10);
  });
  it("adds perimeter add-ons", () => {
    const l = priceLine({ productId: "flex", width: 10, height: 4, addonIds: ["eyelet", "frame"] }, catalog, retail);
    expect(l.components.map((c) => c.quantity)).toEqual([40, 28, 28]);
    expect(l.gross).toBe(480 + 56 + 1680);
    expect(l.cost).toBe(220 + 1120);
  });
  it("falls back to retail when tier rate missing", () => {
    const l = priceLine({ productId: "frame", width: 2, height: 2 }, catalog, dealer);
    expect(l.components[0].rate).toBe(60);
  });
  it("applies min charge", () => {
    const l = priceLine({ productId: "print3d", measure: 20 }, catalog, retail);
    expect(l.gross).toBe(300);
    expect(l.components[0].minChargeApplied).toBe(true);
  });
  it("prices length and piece", () => {
    expect(priceLine({ productId: "led", width: 15 }, catalog, retail).gross).toBe(600);
    expect(priceLine({ productId: "visit", qty: 1 }, catalog, dealer).gross).toBe(300);
  });
  it("combines line and customer discounts", () => {
    const l = priceLine({ productId: "visit", discountPct: 5 }, catalog, { ...retail, customerDiscountPct: 5 });
    expect(l.discount).toBe(50);
    expect(l.taxable).toBe(450);
  });
  it("respects rate override", () => {
    expect(priceLine({ productId: "flex", width: 10, height: 10, rateOverride: 10 }, catalog, retail).gross).toBe(1000);
  });
  it("returns validation errors", () => {
    expect(priceLine({ productId: "flex" }, catalog, retail).error).toMatch(/width/);
    expect(priceLine({ productId: "nope" }, catalog, retail).error).toBeTruthy();
    expect(priceLine({ productId: "print3d" }, catalog, retail).error).toMatch(/gram/);
    expect(priceLine({ productId: "visit", qty: 0 }, catalog, retail).error).toBeTruthy();
  });
});

describe("totals", () => {
  it("splits CGST/SGST intra-state and rounds off", () => {
    const { totals } = priceDocument([{ productId: "flex", width: 10, height: 4 }], catalog, retail);
    expect(totals.taxable).toBe(480);
    expect(totals.cgst).toBe(43.2);
    expect(totals.sgst).toBe(43.2);
    expect(totals.total).toBe(566);
    expect(totals.roundOff).toBe(-0.4);
  });
  it("uses IGST inter-state and handles mixed rates + extra discount", () => {
    const ctx = { tier: "retail", intraState: false };
    const { totals } = priceDocument([{ productId: "visit" }, { productId: "book" }], catalog, ctx, 60);
    expect(totals.taxable).toBe(540);
    // 500*0.9=450 @18 → 81 ; 100*0.9=90 @5 → 4.5
    expect(totals.igst).toBe(85.5);
    expect(totals.cgst).toBe(0);
    expect(totals.total).toBe(626);
  });
  it("caps extra discount and handles empty docs", () => {
    expect(computeTotals([], retail, 100).total).toBe(0);
    const { totals } = priceDocument([{ productId: "visit" }], catalog, retail, 9999);
    expect(totals.taxable).toBe(0);
  });
  it("drops all GST when the bill is without GST", () => {
    const { totals } = priceDocument([{ productId: "flex", width: 10, height: 4 }, { productId: "book" }], catalog, { ...retail, withGst: false });
    expect(totals.withGst).toBe(false);
    expect(totals.taxable).toBe(580);
    expect(totals.cgst + totals.sgst + totals.igst).toBe(0);
    expect(totals.taxByRate).toEqual([]);
    expect(totals.total).toBe(580);
    expect(totals.roundOff).toBe(0);
  });
  it("rounds off without GST too", () => {
    const { totals } = priceDocument([{ productId: "flex", width: 10, height: 4, rateOverride: 12.33 }], catalog, { ...retail, withGst: false });
    expect(totals.taxable).toBe(493.2);
    expect(totals.total).toBe(493);
    expect(totals.roundOff).toBe(-0.2);
  });
  it("rounds the final amount down or up to ₹10, or to a custom figure", () => {
    expect(applyRounding(873.2, { mode: "down" })).toBe(870);
    expect(applyRounding(873.2, { mode: "up" })).toBe(880);
    expect(applyRounding(878.6, { mode: "up" })).toBe(880);
    expect(applyRounding(880, { mode: "up" })).toBe(880);
    expect(applyRounding(880, { mode: "down" })).toBe(880);
    expect(applyRounding(873.2)).toBe(873);
    expect(applyRounding(873.2, { mode: "custom", value: 850 })).toBe(850);
    expect(applyRounding(4873, { mode: "up", step: 100 })).toBe(4900);
  });
  it("applies round-off after GST without touching tax", () => {
    const flex = { productId: "flex", width: 10, height: 4 }; // 480 + 86.40 GST = 566.40
    const down = priceDocument([flex], catalog, retail, 0, { mode: "down" }).totals;
    expect(down.cgst).toBe(43.2);
    expect(down.total).toBe(560);
    expect(down.roundOff).toBe(-6.4);
    const up = priceDocument([flex], catalog, retail, 0, { mode: "up" }).totals;
    expect(up.total).toBe(570);
    expect(up.roundOff).toBe(3.6);
    expect(up.rounding).toEqual({ mode: "up" });
  });
  it("flags round-offs larger than the limit", () => {
    const t = priceDocument([{ productId: "flex", width: 10, height: 4 }], catalog, retail, 0, { mode: "custom", value: 400 }).totals;
    expect(t.roundOffTooLarge).toBe(true);
  });
  it("computes margin", () => {
    const { totals } = priceDocument([{ productId: "flex", width: 10, height: 4 }], catalog, retail);
    expect(totals.margin).toBe(260);
  });
});

describe("helpers", () => {
  it("writes Indian amounts in words", () => {
    expect(amountInWords(566)).toBe("Rupees Five Hundred Sixty Six Only");
    expect(amountInWords(123456)).toBe("Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six Only");
    expect(amountInWords(10000000.5)).toBe("Rupees One Crore and Fifty Paise Only");
    expect(amountInWords(0)).toBe("Rupees Zero Only");
  });
  it("reads state from GSTIN", () => {
    expect(stateFromGstin("36AABCU9603R1ZM")).toBe("36");
    expect(stateFromGstin("bad")).toBeUndefined();
  });
});
