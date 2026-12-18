/**
 * Pure fixed-window rate-limit evaluation (no DB), shared by rate-limit.js and its tests.
 * row: { count, windowStart } | undefined
 */
export function evaluateWindow(row, now, { limit, windowMs }) {
  if (!row) return { count: 0, blocked: false, expired: true, retryAfterMs: 0, remaining: limit };
  const start = new Date(row.windowStart).getTime();
  const expired = now - start >= windowMs;
  const count = expired ? 0 : Number(row.count);
  const blocked = !expired && count >= limit;
  return {
    count,
    blocked,
    expired,
    retryAfterMs: blocked ? start + windowMs - now : 0,
    remaining: Math.max(0, limit - count),
  };
}
