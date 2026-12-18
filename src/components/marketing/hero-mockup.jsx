"use client";

/**
 * Hero artwork: the PrintFlow dashboard as a desktop window, with a floating job-board window,
 * laid on a painting (reference: Cursor's "app window over an oil landscape").
 * Drawn at a fixed 1200 × 700 canvas and scaled to fit its container, so it stays pixel-tidy at every width.
 */

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const W = 1200;
const H = 700;

function FitScale({ children, className }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--s", String(el.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className={cn("relative w-full", className)} style={{ aspectRatio: `${W} / ${H}` }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: H, transform: "scale(var(--s, 1))" }}>
        {children}
      </div>
    </div>
  );
}

function Lights() {
  return (
    <span className="flex gap-2" aria-hidden>
      <i className="size-3 rounded-full bg-[#FF5F57]" />
      <i className="size-3 rounded-full bg-[#FEBC2E]" />
      <i className="size-3 rounded-full bg-[#28C840]" />
    </span>
  );
}

function WindowBar({ title, right }) {
  return (
    <div className="relative flex h-10 shrink-0 items-center border-b border-white/[0.07] px-4">
      <Lights />
      <span className="absolute inset-x-0 text-center text-[13px] text-white/60">{title}</span>
      {right && <span className="ml-auto text-[13px] text-white/50">{right}</span>}
    </div>
  );
}

const JOBS = [
  { t: "Shop board — Sri Sai Medicals", m: "now", s: "Quote ready · ₹632", on: true },
  { t: "Flex 10×4 ft — Ravi Ads", m: "12m", s: "Dealer price · ₹427", up: true },
  { t: "Channel letters — Cafe Bloom", m: "40m", s: "Fabrication + LED" },
  { t: "Sunboard ×20 — Apollo Clinic", m: "1h", s: "UV · Standard quality" },
  { t: "Vinyl wrap — Zoom Cabs", m: "2h", s: "Ready for pickup" },
];

const LINES = [
  ["Star flex — 10ft solvent, HQ", "10 × 4 ft · 40 sq ft × ₹12", "₹480"],
  ["Eyelets, all sides", "28 running ft × ₹2", "₹56"],
];

function Dashboard() {
  return (
    <div className="absolute top-[40px] left-[16px] flex h-[580px] w-[960px] flex-col overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#171717]/95 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl">
      <WindowBar title="PrintFlow" />
      <div className="flex min-h-0 flex-1">
        {/* jobs list */}
        <aside className="w-[290px] shrink-0 border-r border-white/[0.07] py-4">
          <p className="px-5 text-[12px] font-medium tracking-[0.06em] text-white/45 uppercase">Jobs in progress 5</p>
          <ul className="mt-3 space-y-1 px-2">
            {JOBS.map((j) => (
              <li key={j.t} className={cn("rounded-[8px] px-3 py-2.5", j.on && "bg-white/[0.06]")}>
                <div className="flex items-center gap-2.5">
                  <span className={cn("size-3.5 shrink-0 rounded-full border", j.on ? "border-white/70" : "border-white/30")} />
                  <span className={cn("flex-1 truncate text-[14px]", j.on ? "text-white" : "text-white/80")}>{j.t}</span>
                  <span className="text-[12px] text-white/40">{j.m}</span>
                </div>
                <p className={cn("mt-1 truncate pl-6 text-[12.5px]", j.up ? "text-emerald-400/80" : "text-white/45")}>{j.s}</p>
              </li>
            ))}
          </ul>
        </aside>

        {/* quote builder */}
        <section className="flex w-[350px] shrink-0 flex-col border-r border-white/[0.07] p-4">
          <p className="text-[14px] font-medium text-white">New quote</p>
          <div className="mt-3 flex items-center justify-between rounded-[8px] border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
            <div>
              <p className="text-[14px] text-white">Sri Sai Medicals</p>
              <p className="text-[12px] text-white/45">Ameerpet · 98490 •••••</p>
            </div>
            <span className="rounded-[4px] bg-[#002FFF]/25 px-2 py-0.5 text-[12px] text-[#9DB0FF]">Walk-in</span>
          </div>
          <ul className="mt-3 space-y-2">
            {LINES.map(([a, b, c]) => (
              <li key={a} className="rounded-[8px] border border-white/[0.06] px-3 py-2.5">
                <div className="flex justify-between gap-2 text-[13.5px] text-white">
                  <span className="truncate">{a}</span>
                  <span className="font-mono text-[13px] tabular-nums">{c}</span>
                </div>
                <p className="mt-0.5 font-mono text-[11.5px] text-white/45">{b}</p>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1.5 text-[13px]">
            <div className="flex justify-between text-white/55">
              <span>CGST 9% + SGST 9%</span>
              <span className="font-mono tabular-nums">₹96.48</span>
            </div>
            <div className="flex justify-between text-white/55">
              <span>Round off</span>
              <span className="font-mono tabular-nums">−₹0.48</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-white/[0.07] pt-2 text-white">
              <span>Total</span>
              <span className="text-[22px] tracking-[-0.02em] tabular-nums">₹632</span>
            </div>
            <p className="text-[12px] text-emerald-400/80">Margin 38% · walk-in rates applied</p>
          </div>
          <div className="mt-auto rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-3 pt-2.5 pb-2">
            <p className="text-[13.5px] text-white/40">Add item — search your rate card…</p>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="rounded-[5px] bg-[#002FFF]/25 px-2 py-0.5 text-[12px] text-[#9DB0FF]">Walk-in ▾</span>
              <span className="text-[12px] text-white/50">With GST ▾</span>
              <span className="ml-auto flex size-6 items-center justify-center rounded-full bg-white/10 text-[12px] text-white/70">↑</span>
            </div>
          </div>
        </section>

        {/* document preview */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-end border-b border-white/[0.07] px-2 text-[13px]">
            <span className="rounded-t-[6px] border-x border-t border-white/[0.07] bg-white/[0.03] px-3 py-2 text-white">QT/26-27/0142</span>
            <span className="px-3 py-2 text-white/45">Share link</span>
          </div>
          <div className="flex items-center justify-between px-5 pt-3 text-[12.5px]">
            <span className="text-white/45">
              Quotes <span className="text-white/30">›</span> <span className="text-white/80">QT/26-27/0142</span>
            </span>
            <span className="rounded-[5px] bg-[#002FFF] px-2.5 py-1 font-medium text-white">Send on WhatsApp</span>
          </div>
          <div className="px-7 pt-6">
            <p className="text-[22px] tracking-[-0.02em] text-white">Quotation</p>
            <p className="mt-1 text-[13px] text-white/50">Sai Flex &amp; Signs → Sri Sai Medicals</p>
            <div className="mt-5 space-y-2 text-[13px]">
              {[
                ["Star flex print, 10 × 4 ft", "₹480.00"],
                ["Eyelets, all sides", "₹56.00"],
                ["GST 18%", "₹96.48"],
              ].map(([a, b]) => (
                <div key={a} className="flex justify-between border-b border-white/[0.06] pb-2 text-white/75">
                  <span>{a}</span>
                  <span className="font-mono tabular-nums">{b}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div className="grid size-[64px] grid-cols-5 gap-[3px] rounded-[6px] bg-white p-1.5" aria-hidden>
                {"1011001101011101011010110".split("").map((b, i) => (
                  <i key={i} className={b === "1" ? "bg-black" : ""} />
                ))}
              </div>
              <div className="text-right">
                <p className="text-[12px] text-white/45">Total · UPI QR attached</p>
                <p className="text-[28px] tracking-[-0.03em] text-white tabular-nums">₹632</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const COLS = [
  ["New", [["Menu board", "Hotel Taj Deccan", "₹2,150"], ["Glow sign 6×3", "Green Bawarchi", "₹8,400"]]],
  ["Design", [["Standee ×4", "Vijaya Diagnostics", "₹3,600"]]],
  ["Printing", [["Flex 10×4 ft", "Ravi Ads", "₹427"], ["Sunboard ×20", "Apollo Clinic", "₹6,960"]]],
  ["Ready", [["Vinyl wrap", "Zoom Cabs", "₹4,200"], ["ACP letters", "Cafe Bloom", "₹12,500"]]],
];

function JobBoard() {
  return (
    <div className="absolute top-[318px] left-[676px] w-[516px] pb-1 overflow-hidden rounded-[14px] border border-white/[0.1] bg-[#121212]/95 shadow-[0_30px_80px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl">
      <WindowBar title="Job board" right="Today" />
      <div className="grid grid-cols-4 gap-2.5 p-3.5">
        {COLS.map(([c, cards]) => (
          <div key={c}>
            <p className="px-1 text-[13px] text-white/50">
              {c} <span className="text-white/30">{cards.length}</span>
            </p>
            <div className="mt-2.5 space-y-2.5">
              {cards.map(([job, who, amt], i) => {
                const dragging = c === "Printing" && i === 0;
                return (
                  <div
                    key={job}
                    className={cn(
                      "rounded-[8px] border p-2.5 leading-[1.3]",
                      dragging
                        ? "translate-x-3 -translate-y-1 rotate-[3deg] border-[#002FFF]/70 bg-[#1B1F33] shadow-[0_14px_32px_-6px_rgba(0,0,0,0.85)]"
                        : "border-white/[0.07] bg-white/[0.035]",
                    )}
                  >
                    <p className={cn("text-[13.5px]", dragging ? "text-white" : "text-white/85")}>{job}</p>
                    <p className="mt-0.5 truncate text-[12px] text-white/45">{who}</p>
                    <p className="mt-2 font-mono text-[12px] text-white/60 tabular-nums">{amt}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroMockup({ className }) {
  return (
    <FitScale className={className}>
      <div
        role="img"
        aria-label="PrintFlow dashboard: a list of jobs in progress, a quote for Sri Sai Medicals totalling ₹632 with walk-in rates, the quotation preview with a UPI QR, and a job board window."
        className="absolute inset-0 font-sans"
      >
        <Dashboard />
        <JobBoard />
      </div>
    </FitScale>
  );
}
