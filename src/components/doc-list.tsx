import Link from "next/link";
import type { Doc } from "@/db/schema";
import { balanceOf } from "@/lib/data";
import { Empty, Money, StatusBadge, fmtDate } from "./ui";

export function DocList({ docs, kind }: { docs: Doc[]; kind: "quote" | "invoice" }) {
  if (docs.length === 0)
    return (
      <Empty title={kind === "quote" ? "No quotes yet" : "No invoices yet"}>
        <Link href={`/app/new?kind=${kind}`} className="btn-primary">Create your first {kind}</Link>
      </Empty>
    );
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px]">
        <thead className="border-b border-slate-100 bg-slate-50/60">
          <tr>
            <th className="th">Number</th><th className="th">Customer</th><th className="th">Date</th>
            <th className="th">Status</th>{kind === "invoice" && <th className="th">Job</th>}
            <th className="th text-right">Total</th>{kind === "invoice" && <th className="th text-right">Due</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {docs.map((d) => (
            <tr key={d.id} className="hover:bg-slate-50">
              <td className="td font-medium"><Link href={`/app/documents/${d.id}`} className="hover:underline">{d.number}</Link></td>
              <td className="td"><Link href={`/app/documents/${d.id}`}>{d.customer.name}</Link><div className="text-xs capitalize text-slate-500">{d.customer.tier}</div></td>
              <td className="td text-slate-600">{fmtDate(d.date)}</td>
              <td className="td"><StatusBadge status={d.status} /></td>
              {kind === "invoice" && <td className="td"><StatusBadge status={d.jobStatus} /></td>}
              <td className="td text-right"><Money value={d.totals.total} /></td>
              {kind === "invoice" && <td className="td text-right">{balanceOf(d) > 0 ? <Money value={balanceOf(d)} className="text-amber-700" /> : "—"}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
