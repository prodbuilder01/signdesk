import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FileText, IndianRupee, KanbanSquare, Plus, TrendingUp, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { balanceOf, listDocs } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Money, PageHeader, StatusBadge, fmtDate } from "@/components/ui";
import { formatINR } from "@/lib/pricing";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { org, user } = await requireUser();
  const [quotes, invoices] = await Promise.all([listDocs(org.id, "quote"), listDocs(org.id, "invoice")]);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonth = invoices.filter((d) => new Date(d.date) >= monthStart);
  const sales = thisMonth.reduce((s, d) => s + d.totals.total, 0);
  const margin = thisMonth.reduce((s, d) => s + d.totals.margin, 0);
  const taxable = thisMonth.reduce((s, d) => s + d.totals.taxable, 0);
  const unpaid = invoices.filter((d) => balanceOf(d) > 0);
  const dues = unpaid.reduce((s, d) => s + balanceOf(d), 0);
  const openQuotes = quotes.filter((q) => q.status === "sent");
  const activeJobs = invoices.filter((d) => d.jobStatus !== "delivered");
  const recent = [...quotes, ...invoices].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 7);
  const won = quotes.filter((q) => q.status === "accepted").length;
  const conversion = quotes.length ? Math.round((won / quotes.length) * 100) : null;

  // Last 14 days of sales, for the mini bar chart.
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13 + i);
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    const v = invoices.filter((x) => new Date(x.date) >= d && new Date(x.date) < next).reduce((s, x) => s + x.totals.total, 0);
    return { d, v };
  });
  const max = Math.max(1, ...days.map((x) => x.v));

  const stats = [
    { label: "Sales this month", value: formatINR(sales), sub: `${thisMonth.length} invoice${thisMonth.length === 1 ? "" : "s"}`, icon: IndianRupee },
    { label: "Profit (est.)", value: formatINR(margin), sub: taxable ? `${Math.round((margin / taxable) * 100)}% margin` : "Add costs in rate card", icon: TrendingUp },
    { label: "To collect", value: formatINR(dues), sub: `${unpaid.length} unpaid invoice${unpaid.length === 1 ? "" : "s"}`, icon: Wallet, href: "/app/invoices" },
    { label: "Open quotes", value: String(openQuotes.length), sub: conversion != null ? `${conversion}% won so far` : "No quotes yet", icon: FileText, href: "/app/quotes" },
  ];

  const hour = now.getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageHeader
        title={`${greet}, ${user.name.split(" ")[0]}`}
        sub={`${now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} · ${org.name}`}
        actions={
          <>
            <Button asChild variant="outline" size="lg">
              <Link href="/app/new?kind=invoice"><Plus /> Invoice</Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/app/new?kind=quote"><Plus /> New quote</Link>
            </Button>
          </>
        }
      />

      {invoices.length === 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-semibold tracking-tight">Get started</h2>
          <p className="text-sm text-muted-foreground">Three quick things and you&apos;re billing like a pro.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              { done: true, title: "Add your shop details", desc: "Name, GST, address and UPI — they print on every bill.", href: "/app/settings" },
              { done: quotes.length > 0, title: "Make your first quote", desc: "Pick an item, type the size — the right price fills in.", href: "/app/new?kind=quote" },
              { done: false, title: "Send it & get paid", desc: "Share on WhatsApp, convert to invoice, collect via UPI.", href: quotes[0] ? `/app/documents/${quotes[0].id}` : "/app/new?kind=quote" },
            ].map((t, i, all) => {
              const next = !t.done && all.slice(0, i).every((x) => x.done);
              return (
                <Link key={t.title} href={t.href} className={`group rounded-xl border p-4 transition ${t.done ? "bg-muted/50" : next ? "bg-card shadow-sm ring-1 ring-foreground/10 hover:shadow" : "bg-card hover:border-foreground/20"}`}>
                  <span className={`flex size-6 items-center justify-center rounded-full border text-xs ${t.done ? "border-transparent bg-emerald-500 text-white" : "text-muted-foreground"}`}>
                    {t.done ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <p className={`mt-3 text-sm font-medium ${t.done ? "text-muted-foreground line-through decoration-muted-foreground/40" : ""}`}>{t.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{t.desc}</p>
                  {next && <p className="mt-3 flex items-center gap-1 text-xs font-medium text-primary">Start <ArrowRight className="size-3 transition group-hover:translate-x-0.5" /></p>}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => {
          const body = (
            <Card className="h-full gap-2 py-4 transition hover:shadow-sm">
              <CardHeader className="px-4">
                <CardDescription className="flex items-center gap-1.5"><s.icon className="size-3.5" />{s.label}</CardDescription>
                {s.href && <CardAction><ArrowUpRight className="size-4 text-muted-foreground" /></CardAction>}
              </CardHeader>
              <CardContent className="px-4">
                <p className="text-2xl font-semibold tracking-tight tabular-nums">{s.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{s.sub}</p>
              </CardContent>
            </Card>
          );
          return s.href ? <Link key={s.label} href={s.href}>{body}</Link> : <div key={s.label}>{body}</div>;
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales · last 14 days</CardTitle>
            <CardDescription>Invoice totals per day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-36 items-end gap-1.5">
              {days.map(({ d, v }) => (
                <div key={+d} className="group flex flex-1 flex-col items-center gap-1" title={`${fmtDate(d)} · ${formatINR(v)}`}>
                  <div className="w-full rounded-sm bg-primary/80 transition group-hover:bg-primary" style={{ height: `${Math.max(2, (v / max) * 120)}px`, opacity: v ? 1 : 0.15 }} />
                  <span className="text-xs text-muted-foreground">{d.getDate()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KanbanSquare className="size-4" /> In production</CardTitle>
            <CardAction><Button asChild variant="ghost" size="sm"><Link href="/app/jobs">Board <ArrowRight /></Link></Button></CardAction>
          </CardHeader>
          <CardContent>
            {activeJobs.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Nothing in production right now.</p>
            ) : (
              <ul className="-mx-2 space-y-0.5">
                {activeJobs.slice(0, 6).map((d) => (
                  <li key={d.id}>
                    <Link href={`/app/documents/${d.id}`} className="flex items-center justify-between gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted">
                      <span className="truncate">{d.customer.name}</span>
                      <StatusBadge status={d.jobStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardAction><Button asChild variant="ghost" size="sm"><Link href="/app/invoices">All invoices <ArrowRight /></Link></Button></CardAction>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm text-muted-foreground">No quotes or invoices yet — your first one takes about 30 seconds.</p>
              <Button asChild><Link href="/app/new?kind=quote"><Plus /> Make a quote</Link></Button>
            </div>
          ) : (
            <ul className="-mx-2 divide-y">
              {recent.map((d) => (
                <li key={d.id}>
                  <Link href={`/app/documents/${d.id}`} className="flex items-center justify-between gap-3 rounded-md px-2 py-3 hover:bg-muted/60">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{d.customer.name}</p>
                      <p className="text-xs text-muted-foreground">{d.kind === "quote" ? "Quote" : "Invoice"} {d.number} · {fmtDate(d.date)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={d.status} />
                      <Money value={d.totals.total} className="w-24 text-right text-sm font-medium" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
