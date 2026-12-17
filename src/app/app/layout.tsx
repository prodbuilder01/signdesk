import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions";
import { NavLinks } from "@/components/nav-links";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { org, user } = await requireUser();
  if (org.onboardingStep < 5) redirect("/onboarding");
  const trialDays = daysLeft(org.plan, org.planRenewsAt);
  return (
    <div className="min-h-screen lg:flex">
      <aside className="no-print border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:w-60 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-3 lg:block lg:py-5">
          <Link href="/app" className="flex items-center gap-2 font-semibold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" className="h-7 w-7" />
            <span className="truncate">{org.name}</span>
          </Link>
          <Link href="/app/new?kind=quote" className="btn-primary lg:mt-5 lg:w-full">+ New quote</Link>
        </div>
        <NavLinks />
        <div className="hidden px-4 py-4 text-xs text-slate-500 lg:absolute lg:bottom-0 lg:block lg:w-full">
          {trialDays != null && (
            <div className="mb-3 rounded-lg bg-amber-50 p-2.5 text-amber-800">
              Free trial · {trialDays} day{trialDays === 1 ? "" : "s"} left
            </div>
          )}
          <div className="truncate">{user.email}</div>
          <form action={logout}><button className="mt-1 text-slate-600 hover:text-slate-900">Log out</button></form>
        </div>
      </aside>
      <main className="flex-1 px-4 py-6 lg:ml-60 lg:px-8">{children}</main>
    </div>
  );
}

function daysLeft(plan: string, renews: Date | null) {
  if (plan !== "trial" || !renews) return null;
  return Math.max(0, Math.ceil((new Date(renews).getTime() - Date.now()) / 864e5));
}
