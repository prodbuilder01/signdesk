import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { balanceOf, isCancelled, listDocs } from "@/lib/data";
import { AppSidebar } from "@/components/app-sidebar";
import { billingSummary } from "@/lib/plan";
import { DesktopSidebarToggle, MobileTabBar } from "@/components/mobile-tab-bar";
import { ONBOARDING_DONE } from "@/lib/seed";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SpotlightIconButton, SpotlightProvider } from "@/components/spotlight";

// Let the bottom tab bar extend under the iPhone home indicator (padded via safe-area insets).
export const viewport = { viewportFit: "cover" };

export default async function AppLayout({ children }) {
  const { org, user } = await requireUser();
  if (org.onboardingStep < ONBOARDING_DONE) redirect("/onboarding");
  const [quotes, allInvoices] = await Promise.all([listDocs(org.id, "quote"), listDocs(org.id, "invoice")]);
  const invoices = allInvoices.filter((d) => !isCancelled(d));
  const counts = {
    openQuotes: quotes.filter((q) => q.status === "sent").length,
    unpaid: invoices.filter((d) => balanceOf(d) > 0).length,
    activeJobs: invoices.filter((d) => d.jobStatus !== "delivered").length,
  };
  const open = (await cookies()).get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={open}>
      <SpotlightProvider>
        <div className="no-print contents">
          <AppSidebar
            shop={org.name}
            logo={org.logo}
            user={{ name: user.name, email: user.email }}
            counts={counts}
            trialDays={daysLeft(org.plan, org.planRenewsAt)}
            billing={await billingSummary(org)}
          />
        </div>
        <SidebarInset>
          {/* Phones: slim title bar — navigation lives in the bottom tab bar. */}
          <header className="no-print flex h-12 shrink-0 items-center gap-2 border-b px-4 md:hidden">
            {org.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={org.logo} alt="" className="size-6 rounded-md bg-card object-contain" />
            )}
            <span className="flex-1 truncate text-sm font-semibold">{org.name}</span>
            <SpotlightIconButton className="-mr-2" />
          </header>
          <div className="no-print hidden px-6 pt-3 md:block">
            <DesktopSidebarToggle />
          </div>
          <div className="flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-8 md:pt-2 md:pb-8">
            {children}
          </div>
        </SidebarInset>
        <MobileTabBar counts={counts} />
      </SpotlightProvider>
    </SidebarProvider>
  );
}

function daysLeft(plan, renews) {
  if (plan !== "trial" || !renews) return null;
  return Math.max(0, Math.ceil((new Date(renews).getTime() - Date.now()) / 864e5));
}
