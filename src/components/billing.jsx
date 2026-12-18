"use client";

import { useState } from "react";
import { Check, MessageCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

const FEATURES = {
  free: ["30 invoices a month", "Unlimited quotes", "GST invoices with UPI QR", "1 user"],
  pro: ["Unlimited invoices & quotes", "Dealer & corporate price lists", "Job board", "3 users"],
  business: ["Everything in Pro", "Unlimited users", "Priority WhatsApp support", "Dealer portal (coming soon)"],
};

/** Current-plan card. `summary` comes from billingSummary(). */
export function CurrentPlan({ summary }) {
  const { plan, trial, trialDaysLeft, used, limit, month, renewsAt, trialEnded, lapsed } = summary;
  return (
    <Card>
      <CardHeader>
        <CardDescription>Current plan</CardDescription>
        <CardTitle className="flex flex-wrap items-center gap-2 text-xl">
          {trial ? "Pro trial" : plan === "free" ? "Free" : plan === "pro" ? "Pro" : "Business"}
          {trial && (
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {trialDaysLeft} day{trialDaysLeft === 1 ? "" : "s"} left
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {trial && (
          <p className="text-muted-foreground">
            You have every Pro feature until the trial ends. After that you move to the Free plan (30 invoices a
            month) unless you upgrade — nothing is deleted.
          </p>
        )}
        {plan === "free" && (
          <>
            {(trialEnded || lapsed) && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
                {trialEnded ? "Your Pro trial has ended." : "Your Pro plan has expired."} You&apos;re on the Free plan
                now — all your quotes, invoices and customers are safe.
              </p>
            )}
            <div>
              <div className="mb-1.5 flex justify-between">
                <span className="font-medium">Invoices in {month}</span>
                <span className="tabular-nums text-muted-foreground">
                  {used} / {limit}
                </span>
              </div>
              <Progress
                value={Math.min(100, (used / limit) * 100)}
                aria-label={`${used} of ${limit} free invoices used in ${month}`}
                className={cn("h-2", used >= limit && "[&>*]:bg-destructive")}
              />
              {used >= limit && (
                <p className="mt-2 text-destructive">
                  You&apos;ve used all free invoices for {month}. Quotes still work; upgrade to keep invoicing.
                </p>
              )}
            </div>
          </>
        )}
        {!trial && plan !== "free" && renewsAt && (
          <p className="text-muted-foreground">
            Renews on{" "}
            {new Date(renewsAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** Free / Pro / Business comparison with a monthly ↔ yearly switch. */
export function PlanPicker({ current, prices, razorpayReady, supportWhatsapp }) {
  const [period, setPeriod] = useState("monthly");
  const [upgrade, setUpgrade] = useState(null);

  const contactHref = supportWhatsapp
    ? `https://wa.me/${supportWhatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
        `Hi, I'd like to activate PrintFlow ${upgrade ?? "Pro"} (${period}).`,
      )}`
    : "mailto:support@printflow.in?subject=Activate%20PrintFlow";

  return (
    <section aria-labelledby="plans-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="plans-heading" className="text-lg font-semibold">
          Plans
        </h2>
        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-lg border bg-muted/40 p-1">
          {[
            ["monthly", "Monthly"],
            ["yearly", "Yearly · 2 months free"],
          ].map(([v, l]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={period === v}
              onClick={() => setPeriod(v)}
              className={cn(
                "min-h-9 rounded-md px-3 text-sm font-medium transition focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none max-md:min-h-11",
                period === v ? "bg-primary/10 text-primary ring-1 ring-primary/25" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {["free", "pro", "business"].map((p) => {
          const isCurrent = current === p;
          const price = prices[p][period];
          const highlight = p === "pro";
          return (
            <Card key={p} className={cn("relative", highlight && "ring-2 ring-primary/40")}>
              {highlight && (
                <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                  <Sparkles className="size-3" aria-hidden /> Most shops pick this
                </span>
              )}
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {p === "free" ? "Free" : p === "pro" ? "Pro" : "Business"}
                  {isCurrent && (
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      Current
                    </Badge>
                  )}
                </CardTitle>
                <p className="mt-1 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums">{inr(price)}</span>
                  <span className="text-sm text-muted-foreground">
                    {p === "free" ? "forever" : period === "monthly" ? "/ month + GST" : "/ year + GST"}
                  </span>
                </p>
              </CardHeader>
              <CardContent className="flex h-full flex-col gap-4">
                <ul className="space-y-2 text-sm">
                  {FEATURES[p].map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto">
                  {p === "free" ? (
                    <Button variant="outline" className="w-full" disabled>
                      {isCurrent ? "Your plan" : "Included"}
                    </Button>
                  ) : isCurrent ? (
                    <Button variant="outline" className="w-full" disabled>
                      Your plan
                    </Button>
                  ) : razorpayReady ? (
                    // TODO(payments): wire Razorpay Subscriptions checkout here once the owner's Razorpay
                    // account (KYC) is active — create a subscription server-side, open checkout with
                    // RAZORPAY_KEY_ID, and activate the plan from the verified webhook.
                    <Button className="w-full" disabled>
                      Pay with Razorpay (coming soon)
                    </Button>
                  ) : (
                    <Button className="w-full" variant={highlight ? "default" : "outline"} onClick={() => setUpgrade(p === "pro" ? "Pro" : "Business")}>
                      Upgrade to {p === "pro" ? "Pro" : "Business"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!upgrade} onOpenChange={(o) => !o && setUpgrade(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Activate {upgrade}</DialogTitle>
            <DialogDescription>
              Online payment is being set up. {supportWhatsapp ? "Message us on WhatsApp" : "Email us"} to activate{" "}
              {upgrade} today — we&apos;ll send a UPI payment link and switch your plan on the same day.
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-lg bg-muted px-3 py-2 text-sm">
            {upgrade} · {period === "monthly" ? "monthly" : "yearly"}:{" "}
            <span className="font-semibold tabular-nums">
              {inr(prices[upgrade === "Business" ? "business" : "pro"][period])}
            </span>{" "}
            + 18% GST
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpgrade(null)}>
              Not now
            </Button>
            <Button asChild>
              <a href={contactHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden /> {supportWhatsapp ? "Message on WhatsApp" : "Email us"}
              </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
