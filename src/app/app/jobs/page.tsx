import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listDocs } from "@/lib/data";
import { JOB_STATUSES } from "@/db/schema";
import { JobMove } from "@/components/job-move";
import { PageHeader, fmtDate } from "@/components/ui";

export const metadata = { title: "Job board" };

export default async function Jobs() {
  const { org } = await requireUser();
  const cutoff = weekAgo();
  const docs = (await listDocs(org.id, "invoice")).filter((d) => d.jobStatus !== "delivered" || +new Date(d.date) > cutoff);
  return (
    <>
      <PageHeader title="Job board" sub="Every invoice is a job. Move it along as work progresses." />
      <div className="grid gap-3 overflow-x-auto pb-4 md:grid-cols-3 xl:grid-cols-6">
        {JOB_STATUSES.map((s) => {
          const col = docs.filter((d) => d.jobStatus === s);
          return (
            <section key={s} className="min-w-52 rounded-xl bg-slate-100/70 p-2">
              <h2 className="flex justify-between px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                {s}<span className="text-slate-400">{col.length}</span>
              </h2>
              <div className="space-y-2">
                {col.map((d) => (
                  <div key={d.id} className="card p-3 text-sm">
                    <Link href={`/app/documents/${d.id}`} className="font-medium hover:underline">{d.customer.name}</Link>
                    <p className="text-xs text-slate-500">{d.number} · {fmtDate(d.date)}</p>
                    <ul className="mt-1.5 space-y-0.5 text-xs text-slate-600">
                      {d.lines.slice(0, 3).map((l, i) => <li key={i} className="truncate">• {l.title}{l.sizeLabel ? ` ${l.sizeLabel}` : ""}{l.qty > 1 ? ` ×${l.qty}` : ""}</li>)}
                      {d.lines.length > 3 && <li className="text-slate-400">+{d.lines.length - 3} more</li>}
                    </ul>
                    <JobMove id={d.id} status={s} />
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

const weekAgo = () => Date.now() - 7 * 864e5;
