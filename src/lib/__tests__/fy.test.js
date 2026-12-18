import { describe, expect, it } from "vitest";
import { financialYear, formatDocNumber } from "../fy";

describe("financial year numbering", () => {
  it("rolls over on 1 April in Indian time", () => {
    expect(financialYear(new Date("2027-03-31T18:00:00Z"))).toBe("2026-27"); // 31 Mar 23:30 IST
    expect(financialYear(new Date("2027-03-31T18:31:00Z"))).toBe("2027-28"); // 1 Apr 00:01 IST
    expect(financialYear(new Date("2026-12-18T10:00:00Z"))).toBe("2026-27");
    expect(financialYear(new Date("2027-01-05T10:00:00Z"))).toBe("2026-27");
  });
  it("formats document numbers", () => {
    expect(formatDocNumber("INV", "2026-27", 1)).toBe("INV/26-27/0001");
    expect(formatDocNumber("QT", "2027-28", 143)).toBe("QT/27-28/0143");
  });
});
