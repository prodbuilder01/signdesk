import Link from "next/link";
import { cn } from "@/lib/utils";

/** Marketing-only typeface, scoped via a CSS variable on the marketing wrapper. */
/** One typeface across site and app (HIG › Typography: minimize typefaces) — Geist from the root layout. */
export const marketingFont = { variable: "" };

export const INK = "text-[#1E1E1E]";
export const MUTED = "text-[#5F6368]";

/** Small accent pill above headings. */
export function Eyebrow({ children, className }) {
  return (
    <span className={cn("inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[13px] font-medium tracking-[-0.02em] text-primary", className)}>
      {children}
    </span>
  );
}

/** Pill buttons: near-black primary with a hairline ring, ghost secondary, white for dark panels. */
export function PillButton({ href, children, variant = "dark", size = "md", className, ...rest }) {
  const base = "inline-flex items-center justify-center gap-1.5 rounded-full font-medium tracking-[-0.02em] transition active:translate-y-px";
  const sizes = { sm: "h-8 max-md:h-11 px-3.5 text-[13px]", md: "h-10 max-md:h-11 px-5 text-sm", lg: "h-12 px-6 text-[15px]" };
  const variants = {
    dark: "bg-[#0D111B] text-white shadow-[0_0_0_1px_#242628,0_1px_2px_rgba(27,28,29,0.48)] hover:bg-[#1b2030]",
    ghost: "text-[#1E1E1E]/70 hover:bg-black/[0.04] hover:text-[#1E1E1E]",
    light: "bg-white text-[#1E1E1E] shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.08)] hover:bg-white/90",
  };
  return (
    <Link href={href} className={cn(base, sizes[size], variants[variant], className)} {...rest}>
      {children}
    </Link>
  );
}

/** Flat #FAFAFA tile — radius 20, no border, no shadow. */
export function Tile({ className, children, as: As = "div", ...rest }) {
  return (
    <As className={cn("rounded-[20px] bg-[#FAFAFA] p-6", className)} {...rest}>
      {children}
    </As>
  );
}

const TONES = {
  blue: "bg-[#0098F2]/15 text-[#005A9E]",
  violet: "bg-[#6C55FC]/15 text-[#4B33D6]",
  pink: "bg-[#F200C9]/12 text-[#C2009F]",
  green: "bg-emerald-500/15 text-emerald-600",
  amber: "bg-amber-500/15 text-amber-600",
  red: "bg-red-500/12 text-red-600",
};

export function IconTile({ icon: Icon, tone = "blue", className }) {
  return (
    <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-[10px]", TONES[tone], className)}>
      <Icon className="size-4" strokeWidth={2.2} />
    </span>
  );
}

/** Two-tone paragraph: lead in ink, rest muted. */
export function Two({ a, b, className }) {
  return (
    <p className={cn("text-base leading-6 font-medium tracking-[-0.02em]", className)}>
      <span className={INK}>{a}</span> <span className={MUTED}>{b}</span>
    </p>
  );
}

export function SectionTitle({ eyebrow, title, sub, center, className }) {
  return (
    <div className={cn(center && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className={cn("mt-4 text-[28px] leading-9 font-semibold tracking-[-0.03em] sm:text-[32px] sm:leading-10", INK)}>{title}</h2>
      {sub && <p className={cn("mt-3 text-base leading-6 font-medium tracking-[-0.02em]", MUTED)}>{sub}</p>}
    </div>
  );
}

/** Large sky-gradient showcase panel (CSS-only clouds). */
export function SkyPanel({ className, children }) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-[24px] bg-[#94D1F4]", className)}
      style={{
        backgroundImage: [
          "radial-gradient(60% 45% at 15% 100%, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)",
          "radial-gradient(45% 35% at 85% 105%, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)",
          "radial-gradient(30% 22% at 55% 108%, rgba(255,255,255,0.85), rgba(255,255,255,0) 70%)",
          "radial-gradient(35% 25% at 90% 0%, rgba(255,255,255,0.45), rgba(255,255,255,0) 70%)",
          "linear-gradient(180deg, #7CC4F0 0%, #A9DAF6 60%, #D8EEFB 100%)",
        ].join(","),
      }}
    >
      {children}
    </div>
  );
}

/* ---------------- Decorative print-shop props (our own, CSS-only) ---------------- */

export function VinylRoll({ className }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none select-none", className)}>
      <div className="relative h-14 w-44 rotate-[-18deg] rounded-full bg-gradient-to-b from-[#f4f4f2] via-[#dcdcd8] to-[#b9b9b4] shadow-[0_18px_30px_-12px_rgba(0,0,0,0.35)]">
        <div className="absolute top-1/2 -right-1 size-14 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#efefec] to-[#c9c9c4] ring-1 ring-black/5">
          <div className="absolute inset-[30%] rounded-full bg-[#8a8a86] shadow-inner" />
        </div>
        <div className="absolute inset-y-2 left-5 w-16 rounded-full bg-white/50 blur-[2px]" />
      </div>
    </div>
  );
}

export function SwatchFan({ className }) {
  const colors = ["#0098F2", "#F2C94C", "#EB5757", "#27AE60", "#6C55FC"];
  return (
    <div aria-hidden="true" className={cn("pointer-events-none relative h-40 w-28 select-none", className)}>
      {colors.map((c, i) => (
        <div
          key={c}
          className="absolute bottom-0 left-1/2 h-36 w-9 origin-bottom rounded-[8px] bg-white p-1 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.3)] ring-1 ring-black/5"
          style={{ transform: `translateX(-50%) rotate(${(i - 2) * 11}deg)` }}
        >
          <div className="h-1/2 rounded-[5px]" style={{ background: c }} />
          <div className="mt-1 h-1.5 w-4 rounded bg-black/10" />
        </div>
      ))}
      <div className="absolute bottom-1 left-1/2 size-3 -translate-x-1/2 rounded-full bg-[#9a9a96] ring-2 ring-white" />
    </div>
  );
}

export function Eyelets({ className }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none flex gap-2 select-none", className)}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-9 rounded-full bg-gradient-to-br from-[#f7e7a8] via-[#d9b54a] to-[#9c7a1c] shadow-[0_6px_12px_-4px_rgba(0,0,0,0.35)]"
          style={{ transform: `translateY(${i % 2 ? 10 : 0}px) rotate(${i * 25}deg)` }}
        >
          <span className="m-[30%] block size-[40%] rounded-full bg-[#F7FAFC] shadow-inner" />
        </span>
      ))}
    </div>
  );
}
