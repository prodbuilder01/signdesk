"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FileText, Plus, ReceiptIndianRupee, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, Money, StatusBadge, fmtDate } from "./ui";

const FILTERS = {
  quote: [
    ["all", "All"],
    ["sent", "Sent"],
    ["accepted", "Accepted"],
    ["rejected", "Rejected"],
  ],
  invoice: [
    ["all", "All"],
    ["due", "Unpaid"],
    ["paid", "Paid"],
  ],
};

/**
 * docs: [{ id, number, customer:{name,tier}, date, status, jobStatus, total, balance }]
 */
export function DocList({ docs, kind }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return docs.filter((d) => {
      if (s && !`${d.number} ${d.customer.name}`.toLowerCase().includes(s)) return false;
      if (filter === "all") return true;
      if (filter === "due") return d.balance > 0;
      return d.status === filter;
    });
  }, [docs, q, filter]);

  if (docs.length === 0)
    return (
      <Empty
        icon={kind === "quote" ? FileText : ReceiptIndianRupee}
        title={kind === "quote" ? "No quotes yet" : "No invoices yet"}
        sub={
          kind === "quote"
            ? "Price any job in seconds and send it on WhatsApp."
            : "Convert a quote or bill a job directly."
        }
      >
        <Button asChild>
          <Link href={`/app/new?kind=${kind}`}>
            <Plus /> Create your first {kind}
          </Link>
        </Button>
      </Empty>
    );

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex flex-wrap items-center gap-3 border-b p-3">
        <Tabs value={filter} onValueChange={setFilter} className="max-sm:w-full">
          <TabsList aria-label={`Filter ${kind}s`} className="max-md:h-[51px] max-sm:w-full">
            {FILTERS[kind].map(([v, l]) => (
              <TabsTrigger key={v} value={v} className="max-md:px-3">
                {l}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={`Search ${kind}s`}
            className="pl-8"
            placeholder="Search number or customer"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>
      {/* Phones: each document is one tappable card */}
      <ul className="divide-y md:hidden">
        {list.map((d) => (
          <li key={d.id}>
            <Link
              href={`/app/documents/${d.id}`}
              className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{d.customer.name}</span>
                <span className="block text-xs text-muted-foreground">
                  {d.number} · {fmtDate(d.date)}
                </span>
                <span className="mt-1.5 flex flex-wrap gap-1.5">
                  <StatusBadge status={d.status} />
                  {kind === "invoice" && <StatusBadge status={d.jobStatus} />}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <Money value={d.total} className="block font-medium" />
                {kind === "invoice" && d.balance > 0 && (
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                    Due <Money value={d.balance} />
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
        {list.length === 0 && <li className="py-10 text-center text-sm text-muted-foreground">Nothing matches.</li>}
      </ul>
      <Table className="max-md:hidden">
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="pl-4">Number</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            {kind === "invoice" && <TableHead>Job</TableHead>}
            <TableHead className="text-right">Total</TableHead>
            {kind === "invoice" && <TableHead className="pr-4 text-right">Due</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.map((d) => (
            <TableRow key={d.id} className="cursor-pointer" onClick={() => router.push(`/app/documents/${d.id}`)}>
              <TableCell className="pl-4 font-medium">
                <Link
                  href={`/app/documents/${d.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex min-h-6 items-center rounded-sm hover:underline"
                >
                  {d.number}
                </Link>
              </TableCell>
              <TableCell>
                <div className="font-medium">{d.customer.name}</div>
                <div className="text-xs text-muted-foreground capitalize">{d.customer.tier}</div>
              </TableCell>
              <TableCell className="text-muted-foreground">{fmtDate(d.date)}</TableCell>
              <TableCell>
                <StatusBadge status={d.status} />
              </TableCell>
              {kind === "invoice" && (
                <TableCell>
                  <StatusBadge status={d.jobStatus} />
                </TableCell>
              )}
              <TableCell className="text-right">
                <Money value={d.total} />
              </TableCell>
              {kind === "invoice" && (
                <TableCell className="pr-4 text-right">
                  {d.balance > 0 ? (
                    <Money value={d.balance} className="font-medium text-amber-700 dark:text-amber-300" />
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
          {list.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                Nothing matches.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
