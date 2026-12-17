import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { balanceOf, listDocs } from "@/lib/data";
import { Money, PageHeader, StatusBadge, fmtDate } from "@/components/ui";

export const metadata = { title: "Dashboard" };

export default async function Dashboard({ searchParams }: PageProps<"/app">) {
  const { org, user } = await requireUser();
  const sp = await searchParams;
  const [quotes, invoices] = await Promise.all([listDocs(org.id, "quote"), listDocs(org.id, "invoice")]);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonth = invoices.filter((d) => new Date(d.date) >= monthStart);
  const sales = thisMonth.reduce((s, d) => s + d.totals.total, 0);
  const margin = thisMonth.reduce((s, d) => s + d.totals.margin, 0);
  const taxable = thisMonth.reduce((s, d) => s + d.totals.taxable, 0);
  const dues = invoices.reduce((s, d) => s + balanceOf(d), 0);
  const openQuotes = quotes.filter((q) => q.status === "sent");
  const activeJobs = invoices.filter((d) => d.jobStatus !== "delivered");
  const recent = [...quotes, ...invoices].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 8);

  const stats = [
    { label: "Sales this month", value: <Money value={sales} />, sub: `${thisMonth.length} invoices` },
    { label: "Est. margin this month", value: <Money value={margin} />, sub: taxable ? `${Math.round((margin / taxable) * 100)}% of taxable` : "Add costs in rate card" },
    { label: "Outstanding dues", value: <Money value={dues} />, sub: `${invoices.filter((d) => balanceOf(d) > 0).length} unpaid invoices` },
    { label: "Open quotes", value: openQuotes.length, sub: <Money value={openQuotes.reduce((s, q) => s + q.totals.total, 0)} /> },
  ];

  return (
    <>
      <PageHeader
        title={`Namaste, ${user.name.split(" ")[0]}`}
        sub={fmtDate(now)}
        actions={<>
          <Link href="/app/new?kind=invoice" className="btn-ghost">+ Invoice</Link>
          <Link href="/app/new?kind=quote" className="btn-primary">+ Quote</Link>
        </>}
      />
      {sp.welcome && (
        <div className="card mb-6 border-brand-100 bg-brand-50 p-5">
          <p className="font-medium">Your shop is ready 🎉</p>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-slate-700">
            <li><Link className="text-brand-700 underline" href="/app/settings">Add your GSTIN, address and UPI ID</Link> so they appear on invoices.</li>
            <li><Link className="text-brand-700 underline" href="/app/rate-card">Edit the sample rate card</Link> to your own walk-in and dealer prices.</li>
            <li><Link className="text-brand-700 underline" href="/app/new?kind=quote">Make your first quote</Link> — it takes about 30 seconds.</li>
          </ol>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-semibold">{s.value}</p>
            <p className="mt-0.5 text-xs text-slate-500">{s.sub}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <h2 className="border-b border-slate-100 px-4 py-3 font-medium">Recent activity</h2>
          {recent.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">No quotes or invoices yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((d) => (
                <li key={d.id}>
                  <Link href={`/app/documents/${d.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{d.customer.name}</p>
                      <p className="text-xs text-slate-500">{d.kind === "quote" ? "Quote" : "Invoice"} {d.number} · {fmtDate(d.date)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={d.status} />
                      <Money value={d.totals.total} className="text-sm font-medium" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card">
          <h2 className="flex items-center justify-between border-b border-slate-100 px-4 py-3 font-medium">
            Jobs in progress <Link href="/app/jobs" className="text-xs font-normal text-brand-600">Board →</Link>
          </h2>
          {activeJobs.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">Nothing in production.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activeJobs.slice(0, 8).map((d) => (
                <li key={d.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <Link href={`/app/documents/${d.id}`} className="truncate hover:underline">{d.customer.name}</Link>
                  <StatusBadge status={d.jobStatus} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
