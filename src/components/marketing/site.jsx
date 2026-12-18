import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { INK, MUTED, PillButton, marketingFont } from "./kit";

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
    <Link href="/" className={cn("flex items-center gap-2 font-semibold tracking-[-0.03em]", INK, className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={24} height={24} className="size-6 rounded-md" />
      <span className="text-[17px]">PrintFlow</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40">
      <Link href="/signup" className="group block bg-[#F7FAFC] py-1.5 text-center text-[13px] font-medium tracking-[-0.02em] text-primary">
        Free rate-card setup for the first 50 shops
        <ArrowRight className="ml-1 inline size-3.5 transition group-hover:translate-x-0.5" />
      </Link>
      <div className="px-3">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-4 rounded-b-[20px] bg-[rgba(245,245,245,0.6)] px-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)] backdrop-blur-xl sm:px-5">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center gap-6 md:flex">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="text-[15px] font-medium tracking-[-0.02em] text-[#1E1E1E]/70 transition hover:text-[#1E1E1E]">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-1.5">
            <PillButton href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
              Log in
            </PillButton>
            <PillButton href="/signup" size="sm">
              Start free trial
            </PillButton>
          </div>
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
    <footer className="bg-white">
      <div className="mx-auto grid max-w-[1040px] gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className={cn("max-w-xs text-sm leading-5 font-medium tracking-[-0.02em]", MUTED)}>
            Quoting, GST billing and job tracking for flex, signage and print shops in India.
          </p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className={cn("inline-block text-sm font-medium tracking-[-0.02em] hover:underline", INK)}>
            {SUPPORT_EMAIL}
          </a>
        </div>
        {FOOTER.map((col) => (
          <div key={col.title}>
            <h3 className={cn("text-sm font-semibold tracking-[-0.02em]", INK)}>{col.title}</h3>
            <ul className="mt-3 space-y-2">
              {col.links.map(([href, label]) => (
                <li key={label}>
                  <Link href={href} className={cn("text-sm font-medium tracking-[-0.02em] transition hover:text-[#1E1E1E]", MUTED)}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1040px] flex-col gap-2 border-t border-black/5 px-5 py-6 text-[13px] font-medium tracking-[-0.02em] text-[#8D8D8D] sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {BUSINESS_NAME}. Made in India for Indian print shops.
        </p>
        <p>All prices in INR, exclusive of 18% GST.</p>
      </div>
    </footer>
  );
}

export function MarketingShell({ children }) {
  return (
    <div className={cn(marketingFont.variable, "flex min-h-screen flex-col bg-[#F7FAFC] text-[#1E1E1E] antialiased [font-family:var(--font-mk),system-ui,sans-serif]")}>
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

/** Small blue check circle used in hero/plan lists. */
export function CheckDot({ className }) {
  return (
    <span className={cn("inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary", className)}>
      <CheckIcon className="size-3" />
    </span>
  );
}

export function LegalPage({ title, updated, children }) {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <h1 className={cn("text-[32px] leading-10 font-semibold tracking-[-0.03em] sm:text-[40px] sm:leading-[48px]", INK)}>{title}</h1>
        <p className={cn("mt-2 text-sm font-medium", MUTED)}>Last updated: {updated}</p>
        <div className="mt-8 space-y-6 rounded-[20px] bg-white p-6 text-[15px] leading-7 text-[#1E1E1E]/80 sm:p-10 [&_a]:text-primary [&_a]:underline [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-[#1E1E1E] [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
          {children}
        </div>
      </article>
    </MarketingShell>
  );
}
