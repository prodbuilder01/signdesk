/**
 * Indian financial year helpers. Invoice/quote numbers restart every 1 April (IST).
 */

/** Calendar parts of a date as seen in India (server may run in UTC). */
export function istParts(date = new Date()) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(date)
    .reduce((a, x) => ({ ...a, [x.type]: x.value }), {});
  return { year: Number(p.year), month: Number(p.month), day: Number(p.day) };
}

/** "2026-27" for any date between 1 Apr 2026 and 31 Mar 2027 (IST). */
export function financialYear(date = new Date()) {
  const { year, month } = istParts(date);
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String(start + 1).slice(2)}`;
}

/** "INV/26-27/0001" */
export function formatDocNumber(prefix, fy, n) {
  const [a, b] = fy.split("-");
  return `${prefix}/${a.slice(2)}-${b}/${String(n).padStart(4, "0")}`;
}
