"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { saveCustomer } from "@/app/actions";
import { INDIAN_STATES, TIERS, TIER_LABELS, formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Empty } from "./ui";

const TIER_STYLE = {
  dealer: "bg-violet-50 text-violet-700",
  corporate: "bg-blue-50 text-blue-700",
  retail: "bg-muted text-foreground",
};

export function Customers({ customers, dues }) {
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState("");
  const list = customers.filter((c) => `${c.name} ${c.phone ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Button className="ml-auto" onClick={() => setEditing("new")}>
          <Plus /> Add customer
        </Button>
      </div>
      {customers.length === 0 ? (
        <Empty icon={Users} title="No customers yet" sub="They're saved automatically when you make a quote." />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="pl-4">Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Price list</TableHead>
                <TableHead>GSTIN</TableHead>
                <TableHead className="text-right">Dues</TableHead>
                <TableHead className="pr-4" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((c) => (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => setEditing(c)}>
                  <TableCell className="pl-4 font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.phone ?? "—"}</TableCell>
                  <TableCell>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", TIER_STYLE[c.tier])}>
                      {TIER_LABELS[c.tier]}
                    </span>
                    {Number(c.discountPct) > 0 && (
                      <span className="ml-1.5 text-xs text-muted-foreground">−{Number(c.discountPct)}%</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{c.gstin ?? "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {dues[c.id] ? (
                      <span className="font-medium text-amber-700">{formatINR(dues[c.id])}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button asChild variant="ghost" size="sm" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/app/new?kind=quote&customer=${c.id}`}>Quote →</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {list.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    Nothing matches.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        {editing && (
          <CustomerDialog
            key={editing === "new" ? "new" : editing.id}
            c={editing === "new" ? null : editing}
            onClose={() => setEditing(null)}
          />
        )}
      </Dialog>
    </>
  );
}

function Field({ label, children, className }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function CustomerDialog({ c, onClose }) {
  const [state, action, pending] = useActionState(saveCustomer, undefined);
  useEffect(() => {
    if (state?.ok) {
      toast.success(state.ok);
      onClose();
    }
  }, [state, onClose]);
  return (
    <DialogContent className="sm:max-w-lg">
      <form action={action}>
        <DialogHeader>
          <DialogTitle>{c ? "Edit customer" : "New customer"}</DialogTitle>
          <DialogDescription>Their price list is applied to every quote automatically.</DialogDescription>
        </DialogHeader>
        <input type="hidden" name="id" value={c?.id ?? ""} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Name *" className="sm:col-span-2">
            <Input name="name" required defaultValue={c?.name} />
          </Field>
          <Field label="Phone">
            <Input name="phone" inputMode="tel" defaultValue={c?.phone ?? ""} />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" defaultValue={c?.email ?? ""} />
          </Field>
          <Field label="Price list">
            <Select name="tier" defaultValue={c?.tier ?? "retail"}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIERS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {TIER_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Extra discount %">
            <Input
              name="discountPct"
              type="number"
              min={0}
              max={100}
              step="any"
              defaultValue={c ? Number(c.discountPct) : 0}
            />
          </Field>
          <Field label="GSTIN">
            <Input name="gstin" className="uppercase" maxLength={15} defaultValue={c?.gstin ?? ""} />
          </Field>
          <Field label="State">
            <Select name="stateCode" defaultValue={c?.stateCode ?? undefined}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                {INDIAN_STATES.map((s) => (
                  <SelectItem key={s.code} value={s.code}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <Textarea name="address" rows={2} defaultValue={c?.address ?? ""} />
          </Field>
        </div>
        {state?.error && (
          <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>
        )}
        <DialogFooter className="mt-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
