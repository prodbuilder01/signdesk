"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition } from "react";
import {
  ArrowLeft,
  Building2,
  LogOut,
  Cpu,
  Hammer,
  ImagePlus,
  Landmark,
  Lightbulb,
  Loader2,
  MapPin,
  Printer,
  Ruler,
  Smartphone,
  Store,
  Sun,
  Trash2,
  Truck,
  Upload,
} from "lucide-react";
import { saveBusiness, saveIdentity, savePayments, saveRates, saveServices, skipStep } from "@/app/onboarding/actions";
import { logout } from "@/app/actions";
import { INDIAN_STATES, formatINR, stateFromGstin, stateName } from "@/lib/pricing";
import { SERVICES } from "@/lib/seed";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AppBackdrop } from "@/components/app-backdrop";
import { IdentityArt, PaymentsArt, PricesArt, ServicesArt, TaxArt } from "@/components/onboarding-art";

const TOTAL = 5;

/* ------------------------------------------------------------------ */
/* Shell: real-looking app behind frosted glass, modal on top          */
/* ------------------------------------------------------------------ */

export function OnboardingFlow({ step, org, user, rateItems }) {
  const [live, setLive] = useState(() => ({
    name: org.name,
    logo: org.logo,
    registered: org.onboardingStep > 2 ? !!org.gstin : null,
    gstin: org.gstin ?? "",
    address: org.address ?? "",
    picked: org.services ?? [],
    prices: artPrices(rateItems, null),
    upi: org.upiId ?? "",
  }));
  const update = (p) => setLive((l) => ({ ...l, ...p }));

  let body, art;
  if (step === 1) {
    body = <IdentityStep org={org} onChange={update} />;
    art = <IdentityArt name={live.name} logo={live.logo} />;
  } else if (step === 2) {
    body = <BusinessStep org={org} onChange={update} />;
    art = (
      <TaxArt
        name={live.name}
        logo={live.logo}
        registered={live.registered}
        gstin={live.gstin}
        address={live.address}
      />
    );
  } else if (step === 3) {
    body = <ServicesStep selected={org.services ?? []} onChange={update} />;
    art = <ServicesArt picked={live.picked} />;
  } else if (step === 4) {
    body = <RatesStep items={rateItems} onChange={update} />;
    art = <PricesArt items={live.prices} />;
  } else {
    body = <PaymentsStep org={org} onChange={update} />;
    art = <PaymentsArt upi={live.upi} name={live.name} />;
  }

  return (
    <div className="theme-light relative min-h-svh overflow-hidden bg-background text-foreground">
      <AppBackdrop shop={live.name || "Your business"} logo={live.logo} user={user} />

      {/* Frosted glass layer */}
      <div className="fixed inset-0 z-40 bg-white/35 backdrop-blur-[10px] backdrop-saturate-150" aria-hidden />
      <div
        className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.7),transparent_60%)]"
        aria-hidden
      />

      {/* Modal: form left, animated illustration right */}
      <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="onb-title"
          className={cn(
            "relative grid w-full overflow-hidden rounded-t-3xl border border-white/60 bg-background/90 shadow-[0_40px_120px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/5 backdrop-blur-xl sm:rounded-3xl",
            "sm:max-w-md lg:max-w-5xl lg:grid-cols-2",
            step === 4 && "lg:max-w-6xl lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]",
            step === 3 && "sm:max-w-xl",
          )}
        >
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-6 pt-5 sm:px-8 sm:pt-7">
              <div className="flex gap-1.5" aria-label={`Step ${step} of ${TOTAL}`}>
                {[...Array(TOTAL)].map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1 rounded-full transition-all duration-300",
                      i < step ? "w-6 bg-primary" : "w-3 bg-primary/15",
                    )}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  Step {step} of {TOTAL}
                </span>
                <form action={logout}>
                  <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground">
                    <LogOut aria-hidden /> Log out
                  </Button>
                </form>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-center px-6 pt-5 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:py-10">
              {body}
            </div>
          </div>
          <div className="hidden border-l border-black/5 lg:block" aria-hidden>
            {art}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Area items with live numbers, for the prices illustration. */
function artPrices(items, vals) {
  return (items ?? [])
    .filter((i) => i.mode === "area" && i.category !== "Finishing" && (vals ? vals[i.id]?.on : i.active))
    .map((i) => ({
      id: i.id,
      name: i.name,
      retail: vals ? Number(vals[i.id].retail) || 0 : i.retail,
      dealer: vals ? Number(vals[i.id].dealer) || 0 : (i.dealer ?? 0),
    }));
}

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                  */
/* ------------------------------------------------------------------ */

function Heading({ title, sub }) {
  return (
    <div className="mb-6">
      <h1 id="onb-title" className="text-xl font-semibold tracking-tight sm:text-2xl">
        {title}
      </h1>
      {sub && <p className="mt-1.5 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Actions({ pending, label = "Continue", back, disabled, skipStepNo }) {
  const [skipping, startSkip] = useTransition();
  return (
    <>
      <div className="mt-7 flex gap-2">
        {back && (
          <Button asChild variant="outline" className="h-10 w-10 shrink-0 rounded-xl p-0" aria-label="Back">
            <Link href={back}>
              <ArrowLeft />
            </Link>
          </Button>
        )}
        <Button
          type="submit"
          disabled={pending || disabled}
          className="h-10 flex-1 rounded-xl shadow-sm shadow-primary/20"
        >
          {pending && <Loader2 className="animate-spin" />} {label}
        </Button>
      </div>
      {skipStepNo && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 w-full text-muted-foreground"
          disabled={pending || skipping}
          onClick={() => startSkip(() => skipStep(skipStepNo))}
        >
          {skipping && <Loader2 className="animate-spin" />} Skip for now — use the sample{" "}
          {skipStepNo === 4 ? "prices" : "settings"}
        </Button>
      )}
    </>
  );
}

function ErrorText({ state }) {
  if (!state?.error) return null;
  return (
    <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {state.error}
    </p>
  );
}

function Field({ label, hint, optional, children, htmlFor }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-xs font-medium text-muted-foreground">
        {label} {optional && <span className="font-normal text-muted-foreground">· optional</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ChoiceCard({ selected, onClick, icon: Icon, title, desc, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border bg-background/70 p-3.5 text-left transition",
        selected
          ? "border-primary/50 bg-primary/5 ring-3 ring-primary/15"
          : "hover:border-primary/30 hover:bg-primary/[0.02]",
        className,
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border",
          selected ? "border-primary bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{title}</span>
        {desc && <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{desc}</span>}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Step 1 — Business name + logo                                       */
/* ------------------------------------------------------------------ */

/** Downscale an image file to a square-ish ≤256px WebP/PNG data URL. */
async function fileToLogo(file) {
  if (!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(file.type)) throw new Error("Use a PNG, JPG, WebP or SVG image");
  if (file.size > 8 * 1024 * 1024) throw new Error("That file is over 8 MB");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Couldn't read that image"));
      i.src = url;
    });
    const max = 256;
    const scale = Math.min(1, max / Math.max(img.naturalWidth || max, img.naturalHeight || max));
    const w = Math.max(1, Math.round((img.naturalWidth || max) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || max) * scale));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.getContext("2d").drawImage(img, 0, 0, w, h);
    const webp = c.toDataURL("image/webp", 0.9);
    return webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function LogoPicker({ value, onChange, initials }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState();
  const [busy, setBusy] = useState(false);

  async function take(file) {
    if (!file) return;
    setErr(undefined);
    setBusy(true);
    try {
      onChange(await fileToLogo(file));
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          take(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "flex items-center gap-4 rounded-2xl border border-dashed p-3 transition",
          drag ? "border-primary bg-primary/5" : "bg-background/60",
        )}
      >
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="group relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted text-lg font-semibold text-muted-foreground"
          aria-label={value ? "Change logo" : "Upload logo"}
        >
          {busy ? (
            <Loader2 className="size-5 animate-spin" />
          ) : value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Your logo" className="size-full object-contain p-1" />
          ) : initials ? (
            <span className="text-foreground/40">{initials}</span>
          ) : (
            <ImagePlus className="size-5" />
          )}
          <span className="absolute inset-0 hidden items-center justify-center bg-black/40 text-white group-hover:flex">
            <Upload className="size-4" />
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{value ? "Looking good" : "Upload your logo"}</p>
          <p className="text-xs text-muted-foreground">PNG, JPG or SVG · square works best · drag & drop</p>
          <div className="mt-2 flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => input.current?.click()}>
              {value ? "Replace" : "Choose file"}
            </Button>
            {value && (
              <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)} aria-label="Remove logo">
                <Trash2 /> Remove
              </Button>
            )}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => take(e.target.files?.[0])}
        />
      </div>
      {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
    </div>
  );
}

function IdentityStep({ org, onChange }) {
  const [state, action, pending] = useActionState(saveIdentity, undefined);
  const [name, setName] = useState(org.name ?? "");
  const [logo, setLogo] = useState(org.logo ?? null);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const logoField = logo === (org.logo ?? null) ? "" : (logo ?? "remove");

  return (
    <form action={action}>
      <Heading
        title="Let's set up your business"
        sub="Your name and logo appear on every quote and invoice you send."
      />
      <input type="hidden" name="logo" value={logoField} />
      <div className="space-y-5">
        <Field label="Business name" htmlFor="name">
          <Input
            id="name"
            name="name"
            value={name}
            autoFocus
            autoComplete="organization"
            maxLength={80}
            onChange={(e) => {
              setName(e.target.value);
              onChange({ name: e.target.value });
            }}
            placeholder="e.g. Sai Flex & Signs"
            className="h-11 rounded-xl text-base"
          />
        </Field>
        <Field label="Logo" optional>
          <LogoPicker
            value={logo}
            initials={initials}
            onChange={(v) => {
              setLogo(v);
              onChange({ logo: v });
            }}
          />
        </Field>
      </div>
      <ErrorText state={state} />
      <Actions pending={pending} disabled={name.trim().length < 2} />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Step 2 — GST, address, phone                                        */
/* ------------------------------------------------------------------ */

function BusinessStep({ org, onChange }) {
  const [state, action, pending] = useActionState(saveBusiness, undefined);
  const [registered, setRegistered] = useState(org.onboardingStep > 2 ? !!org.gstin : null);
  const [gstin, setGstin] = useState(org.gstin ?? "");
  const [stateCode, setStateCode] = useState(org.stateCode);
  const gstState = stateFromGstin(gstin);

  return (
    <form action={action}>
      <Heading title="Tax & contact details" sub="So your invoices are GST-correct from day one." />
      <input type="hidden" name="registered" value={registered ? "yes" : "no"} />
      <input type="hidden" name="stateCode" value={gstState ?? stateCode} />
      <div className="grid grid-cols-2 gap-3">
        <ChoiceCard
          selected={registered === true}
          onClick={() => {
            setRegistered(true);
            onChange({ registered: true });
          }}
          icon={Building2}
          title="GST registered"
          desc="Print tax invoices"
        />
        <ChoiceCard
          selected={registered === false}
          onClick={() => {
            setRegistered(false);
            onChange({ registered: false });
          }}
          icon={Store}
          title="Not registered"
          desc="Simple bills for now"
        />
      </div>

      {registered != null && (
        <div className="mt-5 space-y-4 animate-in fade-in slide-in-from-top-1">
          {registered ? (
            <Field
              label="GSTIN"
              htmlFor="gstin"
              hint={
                gstState
                  ? `✓ ${stateName(gstState)} — CGST/SGST or IGST is picked automatically`
                  : "15 characters, starts with your state code"
              }
            >
              <Input
                id="gstin"
                name="gstin"
                maxLength={15}
                value={gstin}
                autoFocus
                onChange={(e) => {
                  const g = e.target.value.toUpperCase();
                  setGstin(g);
                  onChange({ gstin: g });
                  const s = stateFromGstin(g);
                  if (s) setStateCode(s);
                }}
                placeholder="36ABCDE1234F1Z5"
                className="h-10 rounded-xl font-mono uppercase"
              />
            </Field>
          ) : (
            <Field label="State" htmlFor="state">
              <select
                id="state"
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="h-10 w-full rounded-xl border bg-background px-3 text-sm"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Shop address" htmlFor="address">
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
              <Textarea
                id="address"
                name="address"
                rows={2}
                defaultValue={org.address ?? ""}
                onChange={(e) => onChange({ address: e.target.value })}
                placeholder="Shop 4, Ameerpet Main Road, Hyderabad 500016"
                className="rounded-xl pl-9"
              />
            </div>
          </Field>
          <Field label="Shop phone / WhatsApp" htmlFor="phone">
            <Input
              id="phone"
              name="phone"
              inputMode="tel"
              defaultValue={org.phone ?? ""}
              placeholder="98480 12345"
              className="h-10 rounded-xl"
            />
          </Field>
        </div>
      )}
      <ErrorText state={state} />
      <Actions pending={pending} back="/onboarding?step=1" disabled={registered == null} />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Step 3 — What do you print?                                         */
/* ------------------------------------------------------------------ */

const SERVICE_ICONS = {
  flex: Printer,
  vinyl: Ruler,
  uv: Sun,
  fabrication: Hammer,
  electrical: Lightbulb,
  cnc3d: Cpu,
  services: Truck,
};

function ServicesStep({ selected, onChange }) {
  const [state, action, pending] = useActionState(saveServices, undefined);
  const [picked, setPicked] = useState(selected);
  const toggle = (id) => {
    const next = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id];
    setPicked(next);
    onChange({ picked: next });
  };
  return (
    <form action={action}>
      <Heading
        title="What does your shop do?"
        sub="Pick everything you offer — we'll build your rate card around it."
      />
      {picked.map((id) => (
        <input key={id} type="hidden" name="services" value={id} />
      ))}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {SERVICES.map((s) => (
          <ChoiceCard
            key={s.id}
            selected={picked.includes(s.id)}
            onClick={() => toggle(s.id)}
            icon={SERVICE_ICONS[s.id] ?? Printer}
            title={s.label}
            desc={s.hint}
            className="p-3"
          />
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Finishing add-ons (eyelets, lamination, frames) are always included.
      </p>
      <ErrorText state={state} />
      <Actions
        pending={pending}
        back="/onboarding?step=2"
        disabled={!picked.length}
        label={picked.length ? `Continue with ${picked.length}` : "Pick at least one"}
      />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Step 4 — Set your prices                                            */
/* ------------------------------------------------------------------ */

const unitOf = (i) =>
  i.mode === "area"
    ? "sq ft"
    : i.mode === "perimeter" || i.mode === "length"
      ? "rft"
      : i.mode === "piece"
        ? "pc"
        : (i.unitLabel ?? "unit");

function RatesStep({ items, onChange }) {
  const [state, action, pending] = useActionState(saveRates, undefined);
  const [vals, setVals] = useState(() =>
    Object.fromEntries(
      items.map((i) => [
        i.id,
        {
          retail: String(i.retail),
          dealer: i.dealer == null ? "" : String(i.dealer),
          cost: i.cost == null ? "" : String(i.cost),
          on: i.active,
        },
      ]),
    ),
  );
  const cats = [...new Set(items.map((i) => i.category))];
  const set = (id, k, v) => {
    const next = { ...vals, [id]: { ...vals[id], [k]: v } };
    setVals(next);
    onChange({ prices: artPrices(items, next) });
  };

  return (
    <form action={action}>
      <Heading
        title="Set your prices"
        sub="Sample rates are filled in. Change them to what you actually charge — walk-in and dealer."
      />
      <div className="-mx-2 max-h-[55vh] space-y-5 overflow-y-auto px-2 pb-1">
        {cats.map((c) => (
          <section key={c}>
            <h3 className="mb-1.5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">{c}</h3>
            <div className="divide-y rounded-xl border bg-background/70">
              {items
                .filter((i) => i.category === c)
                .map((i) => {
                  const v = vals[i.id];
                  const r = Number(v.retail) || 0;
                  const d = Number(v.dealer) || 0;
                  return (
                    <div
                      key={i.id}
                      className={cn(
                        "grid items-center gap-3 p-3 sm:grid-cols-[1fr_repeat(3,88px)]",
                        !v.on && "opacity-45",
                      )}
                    >
                      <input type="hidden" name="id" value={i.id} />
                      <label className="flex cursor-pointer items-start gap-2.5">
                        <input
                          type="checkbox"
                          name={`on_${i.id}`}
                          checked={v.on}
                          onChange={(e) => set(i.id, "on", e.target.checked)}
                          className="mt-0.5 size-4 accent-primary"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-medium leading-tight">{i.name}</span>
                          <span className="text-xs text-muted-foreground">
                            per {unitOf(i)}
                            {i.detail ? ` · ${i.detail}` : ""}
                          </span>
                          {i.mode === "area" && r > 0 && v.on && (
                            <span className="block text-xs text-primary">
                              8×4 ft → {formatINR(r * 32)}
                              {d ? ` · dealer ${formatINR(d * 32)}` : ""}
                            </span>
                          )}
                        </span>
                      </label>
                      {[
                        ["retail", "Walk-in"],
                        ["dealer", "Dealer"],
                        ["cost", "Cost"],
                      ].map(([k, l]) => (
                        <label key={k} className="relative block">
                          <span className="pointer-events-none absolute top-1 left-2.5 text-xs text-muted-foreground">
                            {l} ₹
                          </span>
                          <Input
                            name={`${k}_${i.id}`}
                            type="number"
                            step="any"
                            min={0}
                            value={v[k]}
                            disabled={!v.on}
                            placeholder={k === "dealer" ? "same" : "—"}
                            onChange={(e) => set(i.id, k, e.target.value)}
                            className="h-11 rounded-lg pt-4 text-sm tabular-nums max-md:text-base"
                          />
                        </label>
                      ))}
                    </div>
                  );
                })}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Your cost stays private — it only powers the profit figure on each quote.
      </p>
      <ErrorText state={state} />
      <Actions pending={pending} back="/onboarding?step=3" skipStepNo={4} />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Step 5 — Getting paid                                               */
/* ------------------------------------------------------------------ */

function PaymentsStep({ org, onChange }) {
  const [state, action, pending] = useActionState(savePayments, undefined);
  const [method, setMethod] = useState(org.bankDetails && !org.upiId ? "bank" : "upi");
  const [upi, setUpi] = useState(org.upiId ?? "");
  return (
    <form action={action}>
      <Heading title="Where do you get paid?" sub="Customers scan the QR on your invoice and pay the exact balance." />
      <div className="grid grid-cols-2 gap-3">
        <ChoiceCard
          selected={method === "upi"}
          onClick={() => setMethod("upi")}
          icon={Smartphone}
          title="UPI"
          desc="QR on every invoice"
        />
        <ChoiceCard
          selected={method === "bank"}
          onClick={() => setMethod("bank")}
          icon={Landmark}
          title="Bank transfer"
          desc="Account & IFSC"
        />
      </div>
      <div className="mt-5 space-y-4">
        {method === "upi" ? (
          <Field label="UPI ID" htmlFor="upi" hint="GPay / PhonePe / Paytm → your profile.">
            <Input
              id="upi"
              name="upiId"
              value={upi}
              autoFocus
              onChange={(e) => {
                setUpi(e.target.value.trim());
                onChange({ upi: e.target.value.trim() });
              }}
              placeholder="yourshop@okhdfcbank"
              className="h-10 rounded-xl"
            />
          </Field>
        ) : (
          <input type="hidden" name="upiId" value={upi} />
        )}
        <Field label="Bank details" optional={method === "upi"} htmlFor="bank">
          <Textarea
            id="bank"
            name="bankDetails"
            rows={2}
            defaultValue={org.bankDetails ?? ""}
            placeholder="A/c 1234567890 · IFSC HDFC0001234 · HDFC Bank, Ameerpet"
            className="rounded-xl"
          />
        </Field>
      </div>
      <ErrorText state={state} />
      <Actions pending={pending} back="/onboarding?step=4" label="Finish setup" skipStepNo={5} />
      <p className="mt-3 text-center text-xs text-muted-foreground">You can change any of this later in Settings.</p>
    </form>
  );
}
