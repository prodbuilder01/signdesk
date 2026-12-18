import Link from "next/link";
import { cn } from "@/lib/utils";
import { BRAND, INK, MUTED, PillButton } from "./kit";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://printflow.in";
export const SUPPORT_EMAIL = "support@printflow.in";
export const BUSINESS_NAME = "[Your Business Name]";

const NAV = [
  { href: "/#features", label: "Features" },
  { href: "/#example", label: "How pricing works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function Logo({ className = "" }) {
  return (
    <Link href="/" className={cn("flex min-h-11 items-center gap-2 md:min-h-8", INK, className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={22} height={22} className="size-[22px] rounded-[5px]" />
      <span className="text-[15px] font-medium tracking-[-0.02em]">{BRAND}</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0E0E0E]/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="inline-flex h-8 items-center rounded-[4px] px-2.5 text-[12px] text-[#A1A1A1] transition-colors hover:bg-white/[0.05] hover:text-[#EDEDED]"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <PillButton href="/login" variant="dark" size="sm" className="hidden sm:inline-flex">
            Log in
          </PillButton>
          <PillButton href="/signup" size="sm">
            Start free trial
          </PillButton>
        </div>
      </div>
    </header>
  );
}

const FOOTER = [
  {
    title: "Product",
    links: [
      ["/#features", "Features"],
      ["/#example", "How pricing works"],
      ["/pricing", "Pricing"],
      ["/signup", "Start free trial"],
    ],
  },
  {
    title: "For",
    links: [
      ["/#who", "Flex printing shops"],
      ["/#who", "Signage fabricators"],
      ["/#who", "UV & vinyl studios"],
      ["/#who", "Dealers & wholesalers"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["/terms", "Terms of Service"],
      ["/privacy", "Privacy Policy"],
      ["/refund", "Refund & Cancellation"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className={cn("max-w-xs text-[13px] leading-5", MUTED)}>Quoting, GST billing and job tracking for flex, signage and print shops in India.</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className={cn("inline-flex min-h-11 items-center text-[13px] hover:underline md:min-h-0", INK)}>
            {SUPPORT_EMAIL}
          </a>
        </div>
        {FOOTER.map((col) => (
          <div key={col.title}>
            <h3 className="font-mono text-[12px] text-[#8B8B8B]">{col.title}</h3>
            <ul className="mt-3 space-y-1">
              {col.links.map(([href, label]) => (
                <li key={label}>
                  <Link href={href} className="inline-flex min-h-11 items-center text-[13px] text-[#A1A1A1] transition-colors hover:text-[#EDEDED] md:min-h-7">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1120px] flex-col gap-2 border-t border-white/[0.06] px-5 py-6 font-mono text-[12px] text-[#8B8B8B] sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {BUSINESS_NAME}
        </p>
        <p>All prices in INR, exclusive of 18% GST.</p>
      </div>
    </footer>
  );
}

export function MarketingShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0E0E0E] font-sans text-[#E4E4E4] antialiased [color-scheme:dark] selection:bg-white/20">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function CheckIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function CrossIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M5.3 5.3a1 1 0 0 1 1.4 0L10 8.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 10l3.3 3.3a1 1 0 0 1-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 10 5.3 6.7a1 1 0 0 1 0-1.4Z" />
    </svg>
  );
}

/** Hairline check used in lists. */
export function CheckDot({ className }) {
  return (
    <span className={cn("inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border border-white/15 text-[#EDEDED]", className)}>
      <CheckIcon className="size-2.5" />
    </span>
  );
}

export function LegalPage({ title, updated, children }) {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <h1 className={cn("text-[32px] leading-[1.15] font-normal tracking-[-0.02em] sm:text-[40px]", INK)}>{title}</h1>
        <p className="mt-3 font-mono text-[12px] text-[#8B8B8B]">Last updated: {updated}</p>
        <div className="mt-10 space-y-6 text-[15px] leading-7 text-[#A1A1A1] [&_a]:text-[#EDEDED] [&_a]:underline [&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-normal [&_h2]:tracking-[-0.01em] [&_h2]:text-[#EDEDED] [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-medium [&_strong]:text-[#EDEDED] [&_ul]:space-y-1.5">
          {children}
        </div>
      </article>
    </MarketingShell>
  );
}
