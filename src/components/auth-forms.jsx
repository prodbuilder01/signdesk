"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { login, signup } from "@/app/actions";
import { INDIAN_STATES } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Field({ id, label, children, hint }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  return (
    <form action={action} className="grid gap-4">
      <Field id="shop" label="Shop / business name">
        <Input className="h-10" id="shop" name="shop" required placeholder="e.g. Sai Flex & Signs" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Your name">
          <Input className="h-10" id="name" name="name" required autoComplete="name" />
        </Field>
        <Field id="stateCode" label="State (for GST)">
          <select
            id="stateCode"
            name="stateCode"
            defaultValue="36"
            className="h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="email" label="Email">
        <Input
          className="h-10"
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@shop.com"
        />
      </Field>
      <Field id="password" label="Password" hint="At least 8 characters.">
        <Input
          className="h-10"
          id="password"
          name="password"
          type="password"
          minLength={8}
          required
          autoComplete="new-password"
        />
      </Field>
      <FormError message={state?.error} />
      <Button type="submit" size="lg" className="mt-1 h-10 w-full text-sm" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" /> Setting up your shop…
          </>
        ) : (
          "Start 14-day free trial"
        )}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        No card needed. By signing up you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="grid gap-4">
      <Field id="email" label="Email">
        <Input
          className="h-10"
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@shop.com"
        />
      </Field>
      <div className="grid gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link
            href="/forgot-password"
            className="-my-2 inline-flex min-h-11 items-center px-1 text-sm text-primary hover:underline md:min-h-6"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          className="h-10"
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>
      <FormError message={state?.error} />
      <Button type="submit" size="lg" className="mt-1 h-10 w-full text-sm" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" /> Logging in…
          </>
        ) : (
          "Log in"
        )}
      </Button>
    </form>
  );
}

const BENEFITS = [
  "Right price every time — walk-in, dealer or corporate",
  "GST invoice with UPI QR in one tap",
  "Send quotes on WhatsApp, track jobs to delivery",
];

function QuotePreview() {
  const rows = [
    { item: "Star Flex — HQ", size: "10 × 4 ft · 40 sq ft", walkin: "₹720", dealer: "₹480" },
    { item: "+ Eyelets", size: "28 rft", walkin: "₹56", dealer: "₹42" },
    { item: "Vinyl on Sunboard", size: "3 × 2 ft · 6 sq ft", walkin: "₹450", dealer: "₹330" },
  ];
  return (
    <div className="w-full max-w-sm rounded-2xl border bg-card p-5 shadow-xl shadow-foreground/5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Quote · QT/26-27/0042</p>
          <p className="font-semibold">Sri Sai Medicals</p>
        </div>
        <div className="flex rounded-lg bg-muted p-0.5 text-xs font-medium">
          <span className="rounded-md px-2 py-1 text-muted-foreground">Walk-in</span>
          <span className="rounded-md bg-background px-2 py-1 text-primary shadow-sm">Dealer</span>
        </div>
      </div>
      <div className="mt-4 divide-y text-sm">
        {rows.map((r) => (
          <div key={r.item} className="flex items-center justify-between py-2.5">
            <div>
              <p className="font-medium">{r.item}</p>
              <p className="text-xs text-muted-foreground">{r.size}</p>
            </div>
            <div className="text-right">
              <p className="font-medium tabular-nums">{r.dealer}</p>
              <p className="text-xs text-muted-foreground line-through tabular-nums">{r.walkin}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between rounded-lg bg-primary/5 px-3 py-2.5">
        <span className="text-sm text-muted-foreground">Total incl. 18% GST</span>
        <span className="text-lg font-semibold tabular-nums">₹1,005</span>
      </div>
      <p className="mt-3 text-center text-xs text-emerald-700 dark:text-emerald-300">Margin 38% · dealer rates applied automatically</p>
    </div>
  );
}

export function AuthShell({ title, sub, footer, children }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-blue.svg" alt="" width={27} height={24} className="h-6 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-white.svg" alt="" width={27} height={24} className="hidden h-6 w-auto dark:block" /> PrintFlow
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {sub && <p className="mt-1.5 text-sm text-muted-foreground">{sub}</p>}
          <div className="mt-7">{children}</div>
          {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
        </div>
      </div>
      <aside className="relative hidden flex-col items-center justify-center gap-10 overflow-hidden border-l bg-muted/60 p-12 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_24rem_at_70%_0%,color-mix(in_oklch,var(--color-primary)_12%,transparent),transparent)]" />
        <div className="relative">
          <QuotePreview />
        </div>
        <ul className="relative grid max-w-sm gap-3 text-sm">
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="size-3" />
              </span>
              <span className="text-foreground/80">{b}</span>
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}
