"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck, Cpu, Hammer, IndianRupee, Lightbulb, Printer, Ruler, ScanLine, Sun, Truck, Wifi,
} from "lucide-react";
import { formatINR, stateFromGstin, stateName } from "@/lib/pricing";
import { SERVICES } from "@/lib/seed";
import { cn } from "@/lib/utils";

/* ---------- shared bits ---------- */

/** Soft gradient stage with a dotted grid and two drifting glows. */
export function ArtStage({ children, className }) {
  return (
    <div className={cn("relative h-full min-h-[460px] overflow-hidden bg-gradient-to-br from-sky-50 via-white to-indigo-50", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(15,23,42,0.07)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />
      <div className="absolute -top-24 -right-16 size-72 animate-glow rounded-full bg-sky-200/50 blur-3xl" />
      <div className="absolute -bottom-24 -left-10 size-72 animate-glow rounded-full bg-indigo-200/50 blur-3xl [animation-delay:1.5s]" />
      <div className="relative flex h-full items-center justify-center p-8">{children}</div>
    </div>
  );
}

const Line = ({ w = "w-24", className }) => <span className={cn("block h-2 rounded-full skeleton-shimmer", w, className)} />;

function LogoMark({ name, logo, size = "size-11" }) {
  const initials = (name || "").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm", size)}>
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={logo.slice(-24)} src={logo} alt="" className="size-full animate-pop bg-white object-contain p-0.5" />
      ) : initials ? (
        <span key={initials} className="animate-pop">{initials}</span>
      ) : (
        <span className="size-5 rounded-md skeleton-shimmer" />
      )}
    </div>
  );
}

function Card({ className, style, children }) {
  return (
    <div style={style} className={cn("rounded-2xl border border-white/70 bg-white/95 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.35)] ring-1 ring-black/5", className)}>
      {children}
    </div>
  );
}

/* ---------- 1. Identity: your invoice comes alive ---------- */

export function IdentityArt({ name, logo }) {
  return (
    <ArtStage>
      <div className="relative w-full max-w-[340px]">
        {/* back cards */}
        <Card className="absolute inset-x-6 -top-5 h-full animate-float-slow opacity-60 [--tilt:-4deg]" />
        <Card className="absolute inset-x-3 -top-2.5 h-full animate-float-slow opacity-80 [--tilt:3deg] [animation-delay:1s]" />
        <Card className="relative animate-float p-6">
          <div className="flex items-start justify-between">
            <LogoMark name={name} logo={logo} />
            <div className="text-right">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Quotation</p>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">QT/26-27/0001</p>
            </div>
          </div>
          <p className="mt-6 text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">From</p>
          {name ? (
            <p key={name} className="mt-1 truncate text-xl font-semibold tracking-tight">
              {name}
              <span className="ml-0.5 inline-block h-5 w-px translate-y-0.5 animate-caret bg-foreground" />
            </p>
          ) : (
            <Line w="w-40" className="mt-3 h-3.5" />
          )}
          <div className="mt-2 space-y-1.5"><Line w="w-36" /><Line w="w-24" /></div>
          <div className="mt-6 space-y-3 border-t border-dashed pt-4">
            {[["w-32", "w-12"], ["w-24", "w-10"]].map(([a, b], i) => (
              <div key={i} className="flex items-center justify-between"><Line w={a} /><Line w={b} /></div>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between border-t pt-4">
            <span className="text-xs text-muted-foreground">Total</span>
            <span className="text-lg font-semibold">₹ —</span>
          </div>
        </Card>
        {/* floating badge */}
        <div className="absolute -right-6 -bottom-5 animate-float rounded-full border bg-white px-3 py-1.5 text-xs font-medium shadow-lg [animation-delay:2s]">
          ✨ Your brand on every bill
        </div>
      </div>
    </ArtStage>
  );
}

/* ---------- 2. Tax: becomes a GST tax invoice ---------- */

export function TaxArt({ name, logo, registered, gstin, address }) {
  const st = stateFromGstin(gstin);
  const isTax = registered === true;
  return (
    <ArtStage>
      <div className="relative w-full max-w-[350px]">
        <Card className="animate-float p-6">
          <div className="flex items-start justify-between">
            <LogoMark name={name} logo={logo} size="size-10" />
            <span key={String(isTax)} className={cn("animate-pop rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase", isTax ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-muted text-muted-foreground")}>
              {isTax ? "Tax invoice" : registered === false ? "Bill of supply" : "Invoice"}
            </span>
          </div>
          <p className="mt-4 truncate font-semibold">{name}</p>
          {address ? <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{address}</p> : <Line w="w-40" className="mt-2" />}
          <div className="mt-2 h-4 font-mono text-xs">
            {isTax && (gstin ? (
              <span>GSTIN {gstin}<span className="ml-0.5 inline-block h-3 w-px animate-caret bg-foreground" /></span>
            ) : <Line w="w-36" />)}
          </div>

          <div className="mt-5 space-y-2 border-t pt-4 text-sm">
            <Row l="Star flex · 10 × 4 ft" r="₹480.00" />
            <Row l="Eyelets · 28 rft" r="₹56.00" />
            {isTax && (
              <div key={st ?? "x"} className="animate-pop space-y-2 text-muted-foreground">
                <Row l={`CGST 9%${st ? ` · ${stateName(st)}` : ""}`} r="₹48.24" />
                <Row l="SGST 9%" r="₹48.24" />
              </div>
            )}
            <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{isTax ? "₹632" : "₹536"}</span></div>
          </div>
        </Card>
        {isTax && st && (
          <div className="absolute -right-5 -bottom-6 flex animate-pop items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-xs font-medium shadow-lg">
            <BadgeCheck className="size-4 text-emerald-600" /> GST auto-calculated
          </div>
        )}
      </div>
    </ArtStage>
  );
}

const Row = ({ l, r }) => (
  <div className="flex justify-between gap-4"><span className="truncate">{l}</span><span className="tabular-nums">{r}</span></div>
);

/* ---------- 3. Services: your machines light up ---------- */

const ICONS = { flex: Printer, vinyl: Ruler, uv: Sun, fabrication: Hammer, electrical: Lightbulb, cnc3d: Cpu, services: Truck };

export function ServicesArt({ picked }) {
  return (
    <ArtStage>
      <div className="grid w-full max-w-[360px] grid-cols-3 gap-3">
        {SERVICES.map((s, i) => {
          const Icon = ICONS[s.id] ?? Printer;
          const on = picked.includes(s.id);
          return (
            <div
              key={s.id}
              style={{ animationDelay: `${i * 0.6}s` }}
              className={cn(
                "flex aspect-square animate-float flex-col items-center justify-center gap-2 rounded-2xl border bg-white/90 p-2 text-center shadow-sm transition-all duration-500",
                on ? "scale-105 border-primary/40 shadow-[0_18px_40px_-18px_rgba(42,86,224,0.55)]" : "opacity-50 grayscale",
                i === 6 && "col-start-2",
              )}
            >
              <span className={cn("flex size-10 items-center justify-center rounded-xl transition-colors duration-500", on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                <Icon className="size-5" />
              </span>
              <span className="text-[11px] leading-tight font-medium">{s.label}</span>
            </div>
          );
        })}
      </div>
      <p className="absolute bottom-6 left-0 w-full text-center text-xs text-muted-foreground">
        {picked.length ? `${picked.length} selected — your rate card is built around these` : "Tap what your shop does"}
      </p>
    </ArtStage>
  );
}

/* ---------- 4. Prices: walk-in ↔ dealer flips by itself ---------- */

export function PricesArt({ items }) {
  const [tier, setTier] = useState("retail");
  useEffect(() => {
    const t = setInterval(() => setTier((x) => (x === "retail" ? "dealer" : "retail")), 2600);
    return () => clearInterval(t);
  }, []);
  const rows = items.slice(0, 3);
  const rate = (i) => (tier === "dealer" ? i.dealer || i.retail : i.retail);
  const sub = rows.reduce((s, i) => s + rate(i) * 32, 0);

  return (
    <ArtStage>
      <div className="w-full max-w-[350px]">
        <div className="mx-auto mb-4 flex w-fit rounded-full border bg-white/90 p-1 text-xs shadow-sm">
          {["retail", "dealer"].map((t) => (
            <span key={t} className={cn("rounded-full px-3 py-1 font-medium transition-all duration-500", tier === t ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              {t === "retail" ? "Walk-in customer" : "Dealer"}
            </span>
          ))}
        </div>
        <Card className="animate-float p-5">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Quote · 8 × 4 ft boards</p>
          <div className="mt-3 space-y-2.5">
            {rows.length ? rows.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{i.name}</span>
                  <span key={tier + i.id} className="animate-pop text-xs text-muted-foreground">32 sq ft × {formatINR(rate(i))}</span>
                </span>
                <span key={tier + i.id + "a"} className="animate-pop tabular-nums">{formatINR(rate(i) * 32)}</span>
              </div>
            )) : <><Line w="w-full" /><Line w="w-3/4" /></>}
          </div>
          <div className="mt-4 flex items-end justify-between border-t pt-3">
            <span className="text-xs text-muted-foreground">Total incl. GST</span>
            <span key={tier} className="animate-pop text-2xl font-semibold tabular-nums">{formatINR(Math.round(sub * 1.18))}</span>
          </div>
        </Card>
        <p className="mt-5 text-center text-xs text-muted-foreground">Same job, right price — picked automatically from the customer.</p>
      </div>
    </ArtStage>
  );
}

/* ---------- 5. Payments: scan → paid ---------- */

const QR_N = 21;
// Deterministic, QR-looking module pattern: three finder squares + hashed noise.
const QR_CELLS = (() => {
  const finder = (r, c) => {
    for (const [fr, fc] of [[0, 0], [0, QR_N - 7], [QR_N - 7, 0]]) {
      const y = r - fr, x = c - fc;
      if (y >= 0 && y < 7 && x >= 0 && x < 7) {
        const ring = Math.min(y, x, 6 - y, 6 - x);
        return ring !== 1; // outer ring, gap, 3×3 core
      }
      if (y >= -1 && y <= 7 && x >= -1 && x <= 7) return false; // quiet border
    }
    return null;
  };
  let seed = 7;
  const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  return [...Array(QR_N * QR_N)].map((_, i) => {
    const f = finder(Math.floor(i / QR_N), i % QR_N);
    return f ?? rand() < 0.48;
  });
})();

function FakeQR() {
  return (
    <div className="grid size-full" style={{ gridTemplateColumns: `repeat(${QR_N}, 1fr)` }}>
      {QR_CELLS.map((on, i) => <span key={i} className={on ? "bg-foreground" : ""} />)}
    </div>
  );
}

export function PaymentsArt({ upi, name }) {
  return (
    <ArtStage>
      <div className="relative flex items-center gap-6">
        {/* invoice QR card */}
        <Card className="w-44 animate-float-slow p-4 [--tilt:-3deg]">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Scan to pay</p>
          <div className="relative mt-3 aspect-square rounded-lg border p-2">
            <FakeQR />
            <span className="absolute inset-x-1 h-0.5 animate-scan rounded-full bg-primary shadow-[0_0_12px_2px_rgba(42,86,224,0.6)]" />
          </div>
          <p className="mt-3 truncate text-xs font-medium">{upi || "yourshop@upi"}</p>
          <p className="text-lg font-semibold">₹632.00</p>
        </Card>

        {/* phone */}
        <div className="relative h-72 w-40 animate-float rounded-[2rem] border-[6px] border-neutral-900 bg-neutral-900 shadow-2xl [animation-delay:1s]">
          <div className="absolute top-1.5 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-neutral-700" />
          <div className="flex h-full flex-col items-center justify-center gap-3 rounded-[1.5rem] bg-gradient-to-b from-neutral-800 to-neutral-950 px-3 text-center text-white">
            <ScanLine className="size-8 text-sky-300" />
            <p className="text-xs text-neutral-300">Paying</p>
            <p className="max-w-full truncate text-sm font-semibold">{name || "Your shop"}</p>
            <p className="text-2xl font-semibold">₹632</p>
            <span className="flex items-center gap-1 text-[11px] text-neutral-400"><Wifi className="size-3" /> UPI</span>
          </div>
        </div>

        {/* toast */}
        <div className="absolute -top-10 right-0 flex w-60 animate-toast items-center gap-3 rounded-2xl border bg-white/95 p-3 shadow-xl">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"><IndianRupee className="size-4" /></span>
          <span className="min-w-0 text-xs">
            <span className="block font-semibold">₹632 received</span>
            <span className="text-muted-foreground">Invoice marked paid</span>
          </span>
        </div>
      </div>
    </ArtStage>
  );
}
