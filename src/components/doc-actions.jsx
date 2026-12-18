"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { Ban, Check, Copy, CopyPlus, FileOutput, Link2, MoreHorizontal, Pencil, Printer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cancelInvoice, convertToInvoice, deleteDocument, deletePayment, recordPayment, setJobStatus, setQuoteStatus } from "@/app/actions";
import { formatINR } from "@/lib/pricing";
import { JOB_STATUSES as JOBS } from "@/lib/jobs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


function WhatsAppIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 1 1 7.99 4.42zm8-17.45A11.32 11.32 0 0 0 12.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.67L.62 23.25l5.63-1.48a11.3 11.3 0 0 0 5.8 1.48h.01c6.24 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.33-8.01z" />
    </svg>
  );
}

export function DocActions(props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [reason, setReason] = useState("");
  const cancelled = props.status === "cancelled";
  const isInvoice = props.kind === "invoice";
  const [copied, setCopied] = useState(false);
  const label = props.kind === "quote" ? "quotation" : "invoice";
  const msg =
    `Namaste ${props.customerName},\n\nPlease find your ${label} ${props.number} from ${props.shopName} for ${formatINR(props.total)}.` +
    (props.kind === "invoice" && props.balance > 0
      ? `\nBalance due: ${formatINR(props.balance)} (UPI QR inside).`
      : "") +
    `\n\nView: ${props.shareUrl}\n\nThank you!`;
  const phone = (props.phone ?? "").replace(/\D/g, "");
  const wa = `https://wa.me/${phone.length === 10 ? "91" + phone : phone}?text=${encodeURIComponent(msg)}`;

  async function copy() {
    await navigator.clipboard.writeText(props.shareUrl);
    setCopied(true);
    toast.success("Share link copied");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="no-print mb-6 flex flex-wrap items-center gap-2">
      <Button asChild className="bg-[#25D366] font-semibold text-[#063b1f] hover:bg-[#1fbf5b]">
        <a href={wa} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon className="size-4" /> WhatsApp
        </a>
      </Button>
      <Button variant="outline" onClick={() => window.print()}>
        <Printer /> Print / PDF
      </Button>
      <Button variant="outline" onClick={copy}>
        {copied ? <Check /> : <Link2 />} {copied ? "Copied" : "Copy link"}
      </Button>
      {!cancelled && (
        <Button asChild variant="outline">
          <Link href={`/app/documents/${props.id}/edit`}>
            <Pencil /> Edit
          </Link>
        </Button>
      )}

      {props.kind === "quote" && (
        <>
          <Button disabled={pending} onClick={() =>
              start(async () => {
                const r = await convertToInvoice(props.id);
                if (r?.error) toast.error(r.error, r.upgrade ? { action: { label: "See plans", onClick: () => router.push("/app/billing") } } : undefined);
              })
            }>
            <FileOutput /> Convert to invoice
          </Button>
          <Select
            value={props.status}
            disabled={pending}
            onValueChange={(v) =>
              start(async () => {
                await setQuoteStatus(props.id, v);
                toast.success(`Marked as ${v}`);
              })
            }
          >
            <SelectTrigger className="w-36" aria-label="Quote status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </>
      )}
      {isInvoice && !cancelled && (
        <div className="flex items-center gap-2">
          <span id="job-status-label" className="text-sm text-muted-foreground">Job</span>
          <Select
            value={props.jobStatus}
            disabled={pending}
            onValueChange={(v) =>
              start(async () => {
                await setJobStatus(props.id, v);
                toast.success(`Job moved to ${v}`);
              })
            }
          >
            <SelectTrigger className="w-36 capitalize" aria-labelledby="job-status-label">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {JOBS.map((j) => (
                <SelectItem key={j} value={j} className="capitalize">
                  {j}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="ml-auto" aria-label="More actions">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <Link href={`/app/new?kind=${props.kind}&from=${props.id}`}>
              <CopyPlus /> Duplicate
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={copy}>
            <Copy /> Copy share link
          </DropdownMenuItem>
          {props.canDelete && !isInvoice && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" disabled={pending} onSelect={() => setConfirmDelete(true)}>
                <Trash2 /> Delete {label}
              </DropdownMenuItem>
            </>
          )}
          {props.canDelete && isInvoice && !cancelled && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" disabled={pending} onSelect={() => setConfirmCancel(true)}>
                <Ban /> Cancel invoice
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {label} {props.number}?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed for good, including its share link. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep {label}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={pending} onClick={() => start(() => deleteDocument(props.id))}>
              Delete {label}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel invoice {props.number}?</AlertDialogTitle>
            <AlertDialogDescription>
              The invoice keeps its number (GST needs an unbroken series) but is marked cancelled and removed from
              sales and dues. {props.paid > 0 ? "Remove its payments first." : "This can't be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="cancel-reason" className="text-xs text-muted-foreground">Reason (optional)</Label>
            <Input id="cancel-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Customer cancelled the order" maxLength={300} />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep invoice</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending || props.paid > 0}
              onClick={() =>
                start(async () => {
                  const r = await cancelInvoice(props.id, reason);
                  if (r?.error) toast.error(r.error);
                  else toast.success(r.ok);
                })
              }
            >
              Cancel invoice
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** Payments recorded on an invoice, each removable (with confirmation) by the owner. */
export function PaymentList({ payments, canRemove }) {
  const [pending, start] = useTransition();
  const [target, setTarget] = useState(null);
  if (!payments.length) return null;
  return (
    <Card className="no-print mx-auto mt-6 max-w-4xl">
      <CardHeader>
        <CardTitle>Payments</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y text-sm">
          {payments.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0">
                {p.dateLabel} · <span className="uppercase">{p.method}</span>
                {p.note ? ` · ${p.note}` : ""}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <span className="tabular-nums">{formatINR(p.amount)}</span>
                {canRemove && (
                  <Button variant="ghost" size="icon-sm" aria-label={`Remove payment of ${formatINR(p.amount)}`} onClick={() => setTarget(p)}>
                    <Trash2 />
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
      <AlertDialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this payment?</AlertDialogTitle>
            <AlertDialogDescription>
              {target && `${formatINR(target.amount)} by ${target.method.toUpperCase()} on ${target.dateLabel}`} will be removed and the
              balance due goes back up. Record it again if it was entered wrong.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep payment</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await deletePayment(target.id);
                  if (r?.error) toast.error(r.error);
                  else toast.success(r.ok);
                  setTarget(null);
                })
              }
            >
              Remove payment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

export function PaymentForm({ documentId, balance }) {
  const [state, action, pending] = useActionState(recordPayment, undefined);
  useEffect(() => {
    if (state?.ok) toast.success(state.ok);
  }, [state]);
  if (balance <= 0) return null;
  return (
    <Card className="no-print mx-auto mb-6 max-w-4xl">
      <CardHeader>
        <CardTitle>Record payment</CardTitle>
        <CardDescription>Balance due {formatINR(balance)}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="documentId" value={documentId} />
          <div className="grid gap-1.5">
            <Label htmlFor="pay-amount" className="text-xs text-muted-foreground">Amount (₹)</Label>
            <Input
              id="pay-amount"
              key={balance}
              className="w-36"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              max={balance}
              defaultValue={balance}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pay-mode" className="text-xs text-muted-foreground">Mode</Label>
            <Select name="method" defaultValue="upi">
              <SelectTrigger id="pay-mode" className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upi">UPI</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="bank">Bank</SelectItem>
                <SelectItem value="card">Card</SelectItem>
                <SelectItem value="cheque">Cheque</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid min-w-40 flex-1 gap-1.5">
            <Label htmlFor="pay-note" className="text-xs text-muted-foreground">Note</Label>
            <Input id="pay-note" name="note" placeholder="Advance / UTR no." />
          </div>
          <Button disabled={pending}>{pending ? "Saving…" : "Save payment"}</Button>
          {state?.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
