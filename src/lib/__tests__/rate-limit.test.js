import { describe, expect, it } from "vitest";
import { evaluateWindow } from "../rate-limit-math";

const opts = { limit: 5, windowMs: 15 * 60 * 1000 };
const t0 = Date.UTC(2026, 11, 18, 10, 0, 0);

describe("evaluateWindow", () => {
  it("allows when there is no record", () => {
    const s = evaluateWindow(undefined, t0, opts);
    expect(s.blocked).toBe(false);
    expect(s.expired).toBe(true);
    expect(s.remaining).toBe(5);
  });
  it("counts attempts inside the window", () => {
    const s = evaluateWindow({ count: 3, windowStart: new Date(t0) }, t0 + 60_000, opts);
    expect(s.blocked).toBe(false);
    expect(s.remaining).toBe(2);
  });
  it("blocks at the limit and reports time left", () => {
    const s = evaluateWindow({ count: 5, windowStart: new Date(t0) }, t0 + 5 * 60_000, opts);
    expect(s.blocked).toBe(true);
    expect(s.retryAfterMs).toBe(10 * 60_000);
  });
  it("resets after the window passes", () => {
    const s = evaluateWindow({ count: 9, windowStart: new Date(t0) }, t0 + 15 * 60_000, opts);
    expect(s.blocked).toBe(false);
    expect(s.expired).toBe(true);
    expect(s.count).toBe(0);
  });
});
