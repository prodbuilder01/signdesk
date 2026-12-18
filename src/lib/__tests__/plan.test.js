import { describe, expect, it } from "vitest";
import { daysLeft, effectivePlan, invoiceAllowance, monthStartIST } from "../plan";

const now = new Date("2026-12-18T10:00:00+05:30");
const inDays = (n) => new Date(now.getTime() + n * 864e5);

describe("effectivePlan", () => {
  it("gives Pro while the trial is running", () => {
    const p = effectivePlan({ plan: "trial", planRenewsAt: inDays(5) }, now);
    expect(p).toMatchObject({ plan: "pro", trial: true, trialDaysLeft: 5 });
  });
  it("drops to Free once the trial ends", () => {
    const p = effectivePlan({ plan: "trial", planRenewsAt: inDays(-1) }, now);
    expect(p).toMatchObject({ plan: "free", trial: false, trialEnded: true });
  });
  it("keeps a paid plan until it renews", () => {
    expect(effectivePlan({ plan: "business", planRenewsAt: inDays(20) }, now).plan).toBe("business");
  });
  it("falls back to Free when a paid plan lapses", () => {
    const p = effectivePlan({ plan: "pro", planRenewsAt: inDays(-3) }, now);
    expect(p).toMatchObject({ plan: "free", lapsed: "pro" });
  });
  it("treats unknown plans as Free", () => {
    expect(effectivePlan({ plan: "free" }, now).plan).toBe("free");
  });
});

describe("invoiceAllowance", () => {
  it("allows unlimited invoices during the trial", () => {
    expect(invoiceAllowance({ plan: "trial", planRenewsAt: inDays(3) }, 500, now).ok).toBe(true);
  });
  it("blocks the 31st free invoice with a clear message", () => {
    const org = { plan: "trial", planRenewsAt: inDays(-1) };
    expect(invoiceAllowance(org, 29, now).ok).toBe(true);
    const r = invoiceAllowance(org, 30, now);
    expect(r.ok).toBe(false);
    expect(r.message).toBe("You've used all 30 free invoices for December. Upgrade to Pro for unlimited invoices.");
  });
});

describe("dates", () => {
  it("counts days left and month start in India time", () => {
    expect(daysLeft(inDays(2.2), now)).toBe(3);
    expect(daysLeft(inDays(-2), now)).toBe(0);
    expect(monthStartIST(now).toISOString()).toBe("2026-11-30T18:30:00.000Z");
    // 31 Dec 23:00 IST is still December
    expect(monthStartIST(new Date("2026-12-31T23:00:00+05:30")).toISOString()).toBe("2026-11-30T18:30:00.000Z");
  });
});
