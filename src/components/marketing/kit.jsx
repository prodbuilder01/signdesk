import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { HairlineFigure } from "@/components/marketing/hairline-figure";

/**
 * Marketing design kit — dark, hairline, editorial (save.design-inspired).
 * Near-black canvas, light-weight headings, mono labels, 4px-radius buttons,
 * hairline borders and isometric line illustrations on cards.
 */

export const BRAND = "PrintFlow";

// Colour tokens (used as Tailwind arbitrary values so the site never depends on the app theme).
export const INK = "text-[#EDEDED]";
export const MUTED = "text-[#A1A1A1]";
export const DIM = "text-[#6E6E6E]";
export const LINE = "border-white/[0.08]";

/** Brand accent (from the logo). Use ACCENT for fills; ACCENT_TEXT (lighter tint) for text on the dark canvas — #002FFF itself is too dark to read as text there. */
export const ACCENT = "#002FFF";
export const ACCENT_TEXT = "text-[#8FA3FF]";

/** Mono label, e.g. "Who it's for  6 of 6" or "01". */
export function Mono({ children, className }) {
  return <span className={cn("font-mono text-[12px] tracking-normal text-[#8B8B8B]", className)}>{children}</span>;
}

/** Small top label above a section heading. */
export function Eyebrow({ children, className }) {
  return <p className={cn("font-mono text-[12px] tracking-normal text-[#A1A1A1]", className)}>{children}</p>;
}

/** Buttons: light primary, graphite secondary, text-only ghost. 4px radius like the reference. */
export function PillButton({ href, children, variant = "accent", size = "md", className, ...rest }) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-[4px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C78FF]";
  const sizes = {
    sm: "h-8 max-md:h-11 px-3 text-[12px]",
    md: "h-10 max-md:h-11 px-4 text-[13px]",
    lg: "h-11 px-5 text-[14px]",
  };
  const variants = {
    accent: "bg-[#002FFF] text-white hover:bg-[#1F47FF]",
    light: "bg-[#FAFAFA] text-[#0A0A0A] hover:bg-white",
    dark: "bg-[#262626] text-[#EDEDED] hover:bg-[#303030]",
    ghost: "text-[#A1A1A1] hover:bg-white/[0.06] hover:text-[#EDEDED]",
  };
  return (
    <Link href={href} className={cn(base, sizes[size], variants[variant], className)} {...rest}>
      {children}
    </Link>
  );
}

/** Section heading: light weight, tight tracking, optional mono counter ("6 of 6"). */
export function SectionTitle({ eyebrow, title, sub, count, center, className, as: H = "h2" }) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <H className={cn("text-[28px] leading-[1.15] font-normal tracking-[-0.02em] sm:text-[36px]", INK)}>
        {title}
        {count && <Mono className="ml-3 align-middle text-[13px] text-[#8FA3FF]">{count}</Mono>}
      </H>
      {sub && <p className={cn("mt-4 max-w-xl text-[15px] leading-6", center && "mx-auto", MUTED)}>{sub}</p>}
    </div>
  );
}

/** Two-tone paragraph: lead in ink, rest muted. */
export function Two({ a, b, className }) {
  return (
    <p className={cn("text-[14px] leading-[22px]", className)}>
      <span className={INK}>{a}</span> <span className={MUTED}>{b}</span>
    </p>
  );
}

/** Hairline-bordered surface. */
export function Tile({ className, children, as: As = "div", ...rest }) {
  return (
    <As className={cn("rounded-[12px] border border-white/[0.08] bg-[#121212] p-6", className)} {...rest}>
      {children}
    </As>
  );
}

/* ---------------- Illustrations ---------------- */

const ILLO_DIR = path.join(process.cwd(), "public", "illustrations");

function hasIllo(name) {
  try {
    return fs.existsSync(path.join(ILLO_DIR, `${name}.svg`));
  } catch {
    return false;
  }
}

/**
 * A hairline illustration from /public/illustrations/<name>.svg.
 * Artwork is drawn grey (#B4B4B4) + one dark accent (#111) on white; `invert` flips it for the dark site
 * (grey → #4B4B4B, accent → #EEEEEE), which is exactly the dark-mode pairing in the brief.
 * Until the file exists, a labelled placeholder of the same proportions is shown.
 */
export function Illo({ name, ratio = "4 / 3", alt = "", className, priority }) {
  if (hasIllo(name)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/illustrations/${name}.svg`}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        className={cn("block h-full w-full object-contain invert", className)}
        style={{ aspectRatio: ratio }}
      />
    );
  }
  return (
    <div
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn("relative flex w-full items-center justify-center overflow-hidden", className)}
      style={{ aspectRatio: ratio }}
    >
      <IsoGrid />
      <span className="relative rounded-[4px] border border-dashed border-white/15 bg-[#0E0E0E]/80 px-2 py-1 font-mono text-[11px] text-[#8B8B8B]">
        {name}.svg
      </span>
    </div>
  );
}

/** Faint isometric grid used behind placeholders. */
function IsoGrid() {
  return (
    <svg aria-hidden className="absolute inset-0 h-full w-full text-white/[0.05]" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="iso" width="40" height="23.094" patternUnits="userSpaceOnUse">
          <path
            d="M0 11.547 L20 0 L40 11.547 L20 23.094 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#iso)" />
    </svg>
  );
}

/** Card with an illustration on top and a hairline-separated caption strip below (reference card layout). */
export function IlloCard({ name, figure, alt, title, children, ratio = "4 / 3", className }) {
  return (
    <article
      className={cn(
        "group overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#121212] transition-colors hover:border-[#002FFF]/60",
        className,
      )}
    >
      <div className="px-6 pt-6 pb-4">
        {figure ? (
          <HairlineFigure name={figure} label={alt || title} />
        ) : (
          <Illo
            name={name}
            ratio={ratio}
            className="transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        )}
      </div>
      <div className="border-t border-white/[0.06] px-5 py-4">
        <h3 className={cn("text-[15px] font-medium tracking-[-0.01em]", INK)}>{title}</h3>
        {children && <div className="mt-1.5">{children}</div>}
      </div>
    </article>
  );
}

/** App-window frame (traffic lights + centred title), used around showcase content. */
export function WindowFrame({ title = BRAND, children, className }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[12px] border border-white/[0.1] bg-[#0B0B0B] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]",
        className,
      )}
    >
      <div className="relative flex h-9 items-center border-b border-white/[0.06] px-3">
        <span className="flex gap-1.5" aria-hidden>
          <i className="size-2.5 rounded-full bg-[#FF5F57]" />
          <i className="size-2.5 rounded-full bg-[#FEBC2E]" />
          <i className="size-2.5 rounded-full bg-[#28C840]" />
        </span>
        <span className="absolute inset-x-0 text-center text-[12px] text-[#8B8B8B]">{title}</span>
      </div>
      {children}
    </div>
  );
}

/* ---------------- Hero painting ---------------- */

const PAINTING_FILES = ["hero-painting.webp", "hero-painting.jpg", "hero-painting.png"];

/**
 * Full-bleed painting behind the hero windows. Drop a landscape painting into /public as
 * hero-painting.(webp|jpg|png) and it is used automatically; until then a painted-style
 * landscape is drawn in CSS (sky, distant ridges, hills, lake) with a canvas-grain overlay.
 */
export function Painting({ className }) {
  const file = PAINTING_FILES.find((f) => {
    try {
      return fs.existsSync(path.join(process.cwd(), "public", f));
    } catch {
      return false;
    }
  });
  return (
    <div aria-hidden className={cn("absolute inset-0 overflow-hidden", className)}>
      {file ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/${file}`} alt="" className="h-full w-full object-cover" fetchPriority="high" />
      ) : (
        <div
          className="h-full w-full"
          style={{
            backgroundImage: [
              // lake
              "linear-gradient(180deg, transparent 72%, rgba(150,170,196,0.9) 74%, rgba(118,140,170,0.95) 84%, rgba(96,116,148,1) 100%)",
              // near hills (left, green-olive)
              "radial-gradient(48% 26% at 12% 74%, rgba(96,112,78,0.95), rgba(96,112,78,0) 70%)",
              "radial-gradient(30% 18% at 30% 70%, rgba(120,128,92,0.85), rgba(120,128,92,0) 70%)",
              // mid ridges (mauve)
              "radial-gradient(40% 22% at 78% 62%, rgba(150,128,140,0.9), rgba(150,128,140,0) 70%)",
              "radial-gradient(55% 20% at 55% 64%, rgba(170,150,160,0.8), rgba(170,150,160,0) 72%)",
              // far mountains (cool grey-violet)
              "radial-gradient(60% 18% at 70% 52%, rgba(178,172,190,0.85), rgba(178,172,190,0) 72%)",
              "radial-gradient(45% 16% at 25% 54%, rgba(186,182,198,0.75), rgba(186,182,198,0) 72%)",
              // clouds
              "radial-gradient(30% 10% at 30% 22%, rgba(236,230,222,0.8), rgba(236,230,222,0) 70%)",
              "radial-gradient(40% 12% at 72% 30%, rgba(228,222,216,0.7), rgba(228,222,216,0) 70%)",
              // sky
              "linear-gradient(180deg, #A9B4C6 0%, #C4C7D0 35%, #D6CFC8 55%, #C9C3C8 70%)",
            ].join(","),
          }}
        />
      )}
      {/* canvas grain (stand-in only — a real painting has its own texture) */}
      {!file && (
        <svg className="absolute inset-0 h-full w-full opacity-[0.35] mix-blend-overlay">
          <filter id="pf-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#pf-grain)" />
        </svg>
      )}
      {/* soften so the windows read first */}
      <div className="absolute inset-0 bg-black/10" />
    </div>
  );
}
