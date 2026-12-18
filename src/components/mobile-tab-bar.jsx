"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpenText, CreditCard, FileText, KanbanSquare, LayoutDashboard, LogOut, MoreHorizontal, Plus, ReceiptIndianRupee, Settings,
  Users,
} from "lucide-react";
import { logout } from "@/app/actions";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const MORE = [
  { href: "/app/invoices", label: "Invoices", icon: ReceiptIndianRupee, badge: "unpaid" },
  { href: "/app/rate-card", label: "Rate card", icon: BookOpenText },
  { href: "/app/customers", label: "Customers", icon: Users },
  { href: "/app/settings", label: "Settings", icon: Settings },
  { href: "/app/billing", label: "Billing", icon: CreditCard },
];

function Badge({ n }) {
  if (!n) return null;
  return (
    <span className="absolute -top-1 left-1/2 ml-2 min-w-[18px] rounded-full bg-primary px-1 text-center text-xs leading-[18px] font-semibold text-primary-foreground tabular-nums">
      {n > 99 ? "99+" : n}
    </span>
  );
}

function Tab({ href, label, icon: Icon, active, badge }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span className="relative">
        <Icon className="size-5" aria-hidden />
        <Badge n={badge} />
      </span>
      {label}
    </Link>
  );
}

/** Bottom tab bar for phones (hidden from md up, where the sidebar takes over). */
export function MobileTabBar({ counts }) {
  const path = usePathname();
  const [sheet, setSheet] = useState(null); // "new" | "more" | null
  const isActive = (href, exact) => (exact ? path === href : path.startsWith(href));
  const moreActive = MORE.some((m) => path.startsWith(m.href));
  const close = () => setSheet(null);
  // Focused tasks (creating/editing a quote or invoice) hide the tab bar; their own Save bar takes its place.
  if (path.startsWith("/app/new") || path.endsWith("/edit")) return null;

  return (
    <>
      <nav
        aria-label="Main"
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-background/85 md:hidden"
      >
        <div className="mx-auto flex max-w-md items-stretch gap-1 px-2 pt-1 pb-1">
          <Tab href="/app" label="Home" icon={LayoutDashboard} active={isActive("/app", true)} />
          <Tab href="/app/quotes" label="Quotes" icon={FileText} active={isActive("/app/quotes")} badge={counts.openQuotes} />
          <div className="flex flex-1 items-start justify-center">
            <button
              type="button"
              onClick={() => setSheet("new")}
              aria-label="Create new quote or invoice"
              aria-haspopup="dialog"
              className="-mt-5 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-background transition active:scale-95 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Plus className="size-6" aria-hidden />
            </button>
          </div>
          <Tab href="/app/jobs" label="Jobs" icon={KanbanSquare} active={isActive("/app/jobs")} badge={counts.activeJobs} />
          <button
            type="button"
            onClick={() => setSheet("more")}
            aria-haspopup="dialog"
            className={cn(
              "flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
              moreActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="relative">
              <MoreHorizontal className="size-5" aria-hidden />
              <Badge n={counts.unpaid} />
            </span>
            More
          </button>
        </div>
      </nav>

      <Sheet open={sheet === "new"} onOpenChange={(o) => !o && close()}>
        <SheetContent side="bottom" className="rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <SheetHeader>
            <SheetTitle>Create</SheetTitle>
            <SheetDescription className="sr-only">Start a new quote or invoice</SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-3 px-4">
            {[
              { href: "/app/new?kind=quote", label: "New quote", icon: FileText, sub: "Price a job and share it" },
              { href: "/app/new?kind=invoice", label: "New invoice", icon: ReceiptIndianRupee, sub: "Bill and collect payment" },
            ].map((x) => (
              <Link key={x.href} href={x.href} onClick={close} className="flex min-h-24 flex-col gap-2 rounded-xl border p-4 transition hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><x.icon className="size-5" aria-hidden /></span>
                <span>
                  <span className="block text-sm font-semibold">{x.label}</span>
                  <span className="block text-xs text-muted-foreground">{x.sub}</span>
                </span>
              </Link>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={sheet === "more"} onOpenChange={(o) => !o && close()}>
        <SheetContent side="bottom" className="rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <SheetHeader>
            <SheetTitle>More</SheetTitle>
            <SheetDescription className="sr-only">Other sections of PrintFlow</SheetDescription>
          </SheetHeader>
          <ul className="px-2">
            {MORE.map((m) => {
              const active = path.startsWith(m.href);
              const n = m.badge ? counts[m.badge] : 0;
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
                      active ? "bg-primary/10 text-primary" : "hover:bg-muted",
                    )}
                  >
                    <m.icon className="size-5" aria-hidden />
                    <span className="flex-1">{m.label}</span>
                    {n > 0 && <span className="rounded-full bg-primary/10 px-2 text-xs font-semibold text-primary tabular-nums">{n}</span>}
                  </Link>
                </li>
              );
            })}
            <li className="mt-1 border-t pt-1">
              <form action={logout}>
                <button className="flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-destructive hover:bg-destructive/5 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none">
                  <LogOut className="size-5" aria-hidden /> Log out
                </button>
              </form>
            </li>
          </ul>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** Desktop-only sidebar collapse button with a shortcut hint. */
export function DesktopSidebarToggle() {
  const [mac, setMac] = useState(true);
  return (
    <Tooltip onOpenChange={(o) => o && setMac(/Mac|iPhone|iPad/.test(navigator.platform))}>
      <TooltipTrigger asChild>
        <SidebarTrigger className="hidden text-muted-foreground md:inline-flex" />
      </TooltipTrigger>
      <TooltipContent side="right">Toggle sidebar · {mac ? "⌘B" : "Ctrl+B"}</TooltipContent>
    </Tooltip>
  );
}
