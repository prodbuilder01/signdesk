"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText, ChevronsUpDown, CreditCard, FileText, KanbanSquare, LayoutDashboard, LogOut, ReceiptIndianRupee, Search,
  Settings, Users,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail,
} from "@/components/ui/sidebar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { logout } from "@/app/actions";
import { ShortcutHint, useSpotlight } from "@/components/spotlight";

const GROUPS = [
  {
    label: "Sell",
    items: [
      { href: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/app/quotes", label: "Quotes", icon: FileText, badge: "openQuotes" },
      { href: "/app/invoices", label: "Invoices", icon: ReceiptIndianRupee, badge: "unpaid" },
    ],
  },
  {
    label: "Production",
    items: [{ href: "/app/jobs", label: "Job board", icon: KanbanSquare, badge: "activeJobs" }],
  },
  {
    label: "Setup",
    items: [
      { href: "/app/rate-card", label: "Rate card", icon: BookOpenText },
      { href: "/app/customers", label: "Customers", icon: Users },
      { href: "/app/settings", label: "Settings", icon: Settings },
      { href: "/app/billing", label: "Billing", icon: CreditCard },
    ],
  },
];

/**
 * `billing` (optional, from billingSummary()): { plan, trial, trialDaysLeft, used, limit }.
 * Without it the card falls back to `trialDays` (0 = trial over → Free plan).
 */
export function AppSidebar({ shop, logo, user, counts, trialDays, billing }) {
  const path = usePathname();
  const initials = shop
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/app">
                <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {logo ? <img src={logo} alt="" className="size-full bg-card object-contain" /> : initials}
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-sm font-semibold">{shop}</span>
                  <span className="truncate text-xs text-muted-foreground">PrintFlow</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem className="mt-1">
            <SearchButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {GROUPS.map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((it) => {
                  const active = it.exact ? path === it.href : path.startsWith(it.href);
                  const n = it.badge ? counts[it.badge] : 0;
                  return (
                    <SidebarMenuItem key={it.href}>
                      <SidebarMenuButton asChild isActive={active} tooltip={it.label}>
                        <Link href={it.href}>
                          <it.icon />
                          <span>{it.label}</span>
                        </Link>
                      </SidebarMenuButton>
                      {n > 0 && <SidebarMenuBadge>{n}</SidebarMenuBadge>}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <PlanCard billing={billing} trialDays={trialDays} />
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg">
                  <Avatar className="size-8 rounded-lg">
                    <AvatarFallback className="rounded-lg">{user.name[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel className="font-normal text-muted-foreground">{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/app/settings">
                    <Settings /> Shop settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/onboarding?step=1">
                    <BookOpenText /> Re-run setup
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => logout()}>
                  <LogOut /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function PlanCard({ billing, trialDays }) {
  const trial = billing ? billing.trial : trialDays != null && trialDays > 0;
  const onFree = billing ? billing.plan === "free" : trialDays === 0;
  if (!trial && !onFree) return null;
  const days = billing?.trialDaysLeft ?? trialDays;
  return (
    <div className="rounded-lg border bg-background p-3 text-xs group-data-[collapsible=icon]:hidden">
      {trial ? (
        <>
          <div className="flex items-center justify-between font-medium">
            <span>Pro trial</span>
            <span className="text-muted-foreground">
              {days} day{days === 1 ? "" : "s"} left
            </span>
          </div>
          <Progress value={((14 - days) / 14) * 100} className="mt-2 h-1.5" aria-label={`${days} trial days left`} />
        </>
      ) : (
        <>
          <div className="flex items-center justify-between font-medium">
            <span>Free plan</span>
            {billing?.limit != null && (
              <span className="text-muted-foreground tabular-nums">
                {billing.used}/{billing.limit} invoices
              </span>
            )}
          </div>
          {billing?.limit != null && (
            <Progress
              value={Math.min(100, (billing.used / billing.limit) * 100)}
              className="mt-2 h-1.5"
              aria-label={`${billing.used} of ${billing.limit} free invoices used this month`}
            />
          )}
        </>
      )}
      <Button asChild size="sm" variant="outline" className="mt-2.5 w-full">
        <Link href="/app/billing">{trial ? "Choose a plan" : "Upgrade to Pro"}</Link>
      </Button>
    </div>
  );
}

/** Looks like a search field; opens the ⌘K spotlight, which also creates quotes, invoices and more. */
function SearchButton() {
  const { open } = useSpotlight();
  return (
    <SidebarMenuButton
      onClick={open}
      tooltip="Search (⌘K)"
      aria-keyshortcuts="Meta+K Control+K"
      className="border bg-background text-muted-foreground shadow-none hover:text-foreground"
    >
      <Search />
      <span className="flex-1">Search</span>
      <ShortcutHint className="group-data-[collapsible=icon]:hidden" />
    </SidebarMenuButton>
  );
}
