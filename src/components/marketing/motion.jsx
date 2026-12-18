"use client";

/**
 * Scroll motion for the marketing site — no animation library.
 *
 * One passive scroll listener + one rAF per frame measures every registered element and writes a
 * CSS custom property `--p` (0 → 1) on it. Children animate with plain CSS (calc/clamp on var(--p)),
 * so React never re-renders while scrolling. Everything settles to its final state when the user
 * prefers reduced motion.
 */

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* ---------------- progress engine ---------------- */

const items = new Set();
let queued = false;

function measure() {
  queued = false;
  const vh = window.innerHeight;
  for (const it of items) {
    const r = it.el.getBoundingClientRect();
    let p;
    if (it.mode === "pin") {
      // Tall wrapper with a sticky child: 0 when its top hits the viewport top, 1 when its bottom does.
      const d = r.height - vh;
      p = d > 0 ? -r.top / d : r.top < 0 ? 1 : 0;
    } else {
      // In-flow element: 0 when it enters at the bottom, 1 when it leaves at the top.
      p = (vh - r.top) / (vh + r.height);
    }
    p = Math.min(1, Math.max(0, p));
    if (Math.abs(p - it.p) > 0.0005) {
      it.p = p;
      it.el.style.setProperty("--p", p.toFixed(4));
    }
  }
}

function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(measure);
  }
}

function register(it) {
  if (!items.size) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  items.add(it);
  schedule();
  return () => {
    items.delete(it);
    if (!items.size) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useProgress(ref, mode) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion()) {
      el.style.setProperty("--p", "1");
      return;
    }
    return register({ el, mode, p: -1 });
  }, [ref, mode]);
}

/** Maps the parent's --p from [a, b] onto 0 → 1 (as a CSS expression). */
export const seg = (a, b) => `clamp(0, calc((var(--p, 0) - ${a}) / ${b - a}), 1)`;

/* ---------------- pinned scene ---------------- */

/** A tall section whose content stays pinned while you scroll through it. Children read var(--p). */
export function ScrollScene({ height = "250vh", className, innerClassName, children, ...rest }) {
  const ref = useRef(null);
  useProgress(ref, "pin");
  return (
    <div ref={ref} className={cn("relative", className)} style={{ height }} {...rest}>
      <div className={cn("sticky top-0 h-svh overflow-hidden", innerClassName)}>{children}</div>
    </div>
  );
}

/** In-flow element that exposes its pass-through progress as var(--p). */
export function ScrollTrack({ as: As = "div", className, style, children }) {
  const ref = useRef(null);
  useProgress(ref, "flow");
  return (
    <As ref={ref} className={className} style={style}>
      {children}
    </As>
  );
}

/** Words that light up one by one as the enclosing scene progresses through [from, to]. */
export function WordReveal({ text, from = 0, to = 1, dim = 0.16, className }) {
  const words = text.split(" ");
  const step = (to - from) / words.length;
  return (
    <span className={className}>
      {words.map((w, i) => {
        const a = from + i * step;
        return (
          <span
            key={i}
            className="inline-block transition-opacity duration-150"
            style={{ opacity: `max(${dim}, ${seg(a, a + step * 2.2)})` }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </span>
  );
}

/* ---------------- hero: framed window grows to full screen ---------------- */

export function HeroExpand({ chrome = "PrintFlow", caption, children }) {
  const e = seg(0, 0.55); // expansion
  return (
    <ScrollScene height="230vh" className="-mt-4 sm:-mt-8">
      <div
        className="absolute inset-0 bg-[#0B0B0B] will-change-[clip-path]"
        style={{
          clipPath: `inset(calc((1 - ${e}) * 9%) calc((1 - ${e}) * max(20px, (100vw - 1080px) / 2)) calc((1 - ${e}) * 4%) round calc((1 - ${e}) * 14px))`,
        }}
      >
        {/* window chrome, fades away as it opens up */}
        <div
          className="absolute inset-x-0 top-[9%] z-10 flex h-9 items-center justify-center border-b border-white/[0.06] max-sm:top-[9.5%]"
          style={{ opacity: `calc(1 - ${seg(0.15, 0.4)})`, marginInline: "max(20px, (100vw - 1080px) / 2)" }}
          aria-hidden
        >
          <span className="absolute left-3 flex gap-1.5">
            <i className="size-2.5 rounded-full bg-[#FF5F57]" />
            <i className="size-2.5 rounded-full bg-[#FEBC2E]" />
            <i className="size-2.5 rounded-full bg-[#28C840]" />
          </span>
          <span className="text-[12px] text-[#8B8B8B]">{chrome}</span>
        </div>

        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_30%,#1C1C1C_0%,#0B0B0B_65%)]" />

        {/* artwork: slight zoom-out as the frame opens */}
        <div
          className="absolute inset-0 flex items-center justify-center px-6 will-change-transform"
          style={{ transform: `scale(calc(1.08 - ${e} * 0.08)) translateY(calc(${seg(0.55, 1)} * -6%))` }}
        >
          <div className="w-full max-w-[1100px]">{children}</div>
        </div>

        {/* caption fades in once the window is full screen */}
        {caption && (
          <div className="absolute inset-x-0 bottom-[12%] px-5 text-center">
            <p className="mx-auto max-w-[760px] text-[26px] leading-[1.2] tracking-[-0.02em] text-[#EDEDED] sm:text-[40px]">
              <WordReveal text={caption} from={0.55} to={0.92} dim={0} />
            </p>
          </div>
        )}
      </div>
    </ScrollScene>
  );
}

/* ---------------- statement: words light up, then a punchline ---------------- */

export function Statement({ lead, punch, note }) {
  return (
    <ScrollScene height="260vh" innerClassName="flex items-center">
      <div className="mx-auto w-full max-w-[1120px] px-5">
        <p className="max-w-[900px] text-[28px] leading-[1.2] tracking-[-0.02em] text-[#EDEDED] sm:text-[44px]">
          <WordReveal text={lead} from={0.02} to={0.55} />
        </p>
        <div
          className="mt-10 will-change-transform"
          style={{ opacity: seg(0.62, 0.78), transform: `translateY(calc((1 - ${seg(0.62, 0.8)}) * 40px))` }}
        >
          <p className="text-[28px] leading-[1.2] tracking-[-0.02em] text-[#EDEDED] sm:text-[44px]">{punch}</p>
          {note && <div className="mt-6 max-w-[560px] text-[15px] leading-6 text-[#A1A1A1]">{note}</div>}
        </div>
      </div>
    </ScrollScene>
  );
}

/* ---------------- pinned horizontal gallery ---------------- */

export function HorizontalGallery({ header, children }) {
  const wrap = useRef(null);
  const track = useRef(null);
  const [h, setH] = useState(null);

  useEffect(() => {
    const fit = () => {
      const t = track.current;
      if (!t) return;
      const off = window.innerWidth < 768 || reducedMotion();
      const dist = off ? 0 : Math.max(0, t.scrollWidth - t.clientWidth);
      t.style.setProperty("--dist", `${dist}px`);
      setH(off ? null : `${dist + window.innerHeight}px`);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useProgress(wrap, "pin");

  return (
    <div ref={wrap} className="relative" style={{ height: h ?? "auto" }}>
      <div className={cn(h && "sticky top-0 flex h-svh flex-col justify-center overflow-hidden")}>
        <div className="mx-auto w-full max-w-[1120px] px-5">{header}</div>
        <div
          ref={track}
          className="mt-10 grid gap-4 px-5 sm:grid-cols-2 md:flex md:gap-4 md:pr-[max(20px,calc((100vw-1080px)/2))] md:pl-[max(20px,calc((100vw-1080px)/2))] md:will-change-transform [&>*]:md:w-[360px] [&>*]:md:shrink-0"
          style={{ transform: "translate3d(calc(var(--p, 0) * var(--dist, 0px) * -1), 0, 0)" }}
        >
          {children}
        </div>
        {h && (
          <div className="mx-auto mt-10 h-px w-full max-w-[1080px] bg-white/[0.08]" aria-hidden>
            <div className="h-px origin-left bg-white/60" style={{ transform: "scaleX(var(--p, 0))" }} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- giant text sliding across ---------------- */

export function SlideText({ children, className, reverse }) {
  return (
    <ScrollTrack className={cn("overflow-hidden", className)}>
      <p
        className="text-[64px] leading-none font-normal tracking-[-0.04em] whitespace-nowrap text-[#EDEDED] will-change-transform sm:text-[140px]"
        style={{ transform: reverse ? "translateX(calc(-60% + var(--p, 0) * 70%))" : "translateX(calc(10% - var(--p, 0) * 70%))" }}
      >
        {children}
      </p>
    </ScrollTrack>
  );
}

/* ---------------- reveal on enter ---------------- */

export function Reveal({ as: As = "div", from = "up", delay = 0, className, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => el.setAttribute("data-shown", "");
    if (reducedMotion() || !("IntersectionObserver" in window)) return show();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          show();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const offset = { up: "0, 28px", left: "-48px, 0", right: "48px, 0", none: "0, 0" }[from];
  return (
    <As ref={ref} className={cn("pf-reveal", className)} style={{ "--rv-from": offset, "--rv-delay": `${delay}ms` }} {...rest}>
      {children}
    </As>
  );
}

/* ---------------- number that counts up when seen ---------------- */

const fmt = (n) => n.toLocaleString("en-IN");

/** Renders the final value (SSR / no JS / reduced motion); counts up from 0 the first time it scrolls into view. */
export function CountUp({ value, prefix = "₹", className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !("IntersectionObserver" in window)) return;
    let raf;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / 1100);
          el.textContent = prefix + fmt(Math.round(value * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, prefix]);
  return (
    <span ref={ref} className={className}>
      {prefix}
      {fmt(value)}
    </span>
  );
}

/* ---------------- header: full bar → floating pill ---------------- */

export function HeaderFrame({ children }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className="pointer-events-none sticky top-0 z-40 px-3">
      <div
        className={cn(
          "pointer-events-auto mx-auto flex h-14 items-center justify-between gap-4 border px-5 transition-[max-width,margin,background-color,border-color,border-radius,height] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none",
          scrolled
            ? "mt-2 h-12 max-w-[760px] rounded-[10px] border-white/[0.08] bg-[#161616]/85 px-3 backdrop-blur-md"
            : "mt-0 max-w-[1120px] rounded-none border-transparent bg-transparent",
        )}
      >
        {children}
      </div>
    </header>
  );
}
