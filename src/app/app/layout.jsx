import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { balanceOf, listDocs } from "@/lib/data";
import { AppSidebar } from "@/components/app-sidebar";
import { ONBOARDING_DONE } from "@/lib/seed";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export default async function AppLayout({ children }) {
  const { org, user } = await requireUser();
  if (org.onboardingStep < ONBOARDING_DONE) redirect("/onboarding");
  const [quotes, invoices] = await Promise.all([listDocs(org.id, "quote"), listDocs(org.id, "invoice")]);
  const counts = {
    openQuotes: quotes.filter((q) => q.status === "sent").length,
    unpaid: invoices.filter((d) => balanceOf(d) > 0).length,
    activeJobs: invoices.filter((d) => d.jobStatus !== "delivered").length,
  };
  const open = (await cookies()).get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={open}>
      <div className="no-print contents">
        <AppSidebar shop={org.name} logo={org.logo} user={{ name: user.name, email: user.email }} counts={counts} trialDays={daysLeft(org.plan, org.planRenewsAt)} />
      </div>
      <SidebarInset>
        <header className="no-print flex h-12 shrink-0 items-center gap-2 border-b px-4 md:hidden">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 h-4" />
          <span className="truncate text-sm font-medium">{org.name}</span>
        </header>
        <div className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function daysLeft(plan, renews) {
  if (plan !== "trial" || !renews) return null;
  return Math.max(0, Math.ceil((new Date(renews).getTime() - Date.now()) / 864e5));
}
