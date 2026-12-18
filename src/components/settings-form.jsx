"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { saveSettings } from "@/app/actions";
import { INDIAN_STATES } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

function Field({ label, hint, children, className }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SettingsForm({ org }) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  useEffect(() => {
    if (state?.ok) toast.success(state.ok);
    if (state?.error) toast.error(state.error);
  }, [state]);
  return (
    <form action={action} className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Business</CardTitle>
          <CardDescription>Printed at the top of every quote and invoice.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Shop name" className="sm:col-span-2">
            <Input name="name" defaultValue={org.name} />
          </Field>
          <Field label="GSTIN" hint="State is picked from the GSTIN automatically.">
            <Input name="gstin" className="uppercase" maxLength={15} defaultValue={org.gstin ?? ""} />
          </Field>
          <Field label="State">
            <Select name="stateCode" defaultValue={org.stateCode}>
              <SelectTrigger className="w-full">
                <SelectValue />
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
          <Field label="Phone">
            <Input name="phone" inputMode="tel" defaultValue={org.phone ?? ""} />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" defaultValue={org.email ?? ""} />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <Textarea name="address" rows={2} defaultValue={org.address ?? ""} />
          </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Getting paid</CardTitle>
          <CardDescription>Your UPI ID prints as a scan-to-pay QR for the exact balance due.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="UPI ID">
            <Input name="upiId" placeholder="yourshop@okhdfcbank" defaultValue={org.upiId ?? ""} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quote prefix">
              <Input name="quotePrefix" defaultValue={org.quotePrefix} />
            </Field>
            <Field label="Invoice prefix">
              <Input name="invoicePrefix" defaultValue={org.invoicePrefix} />
            </Field>
          </div>
          <Field label="Bank details" className="sm:col-span-2">
            <Textarea
              name="bankDetails"
              rows={2}
              placeholder="A/c 1234… · IFSC HDFC0001234 · HDFC Bank, Ameerpet"
              defaultValue={org.bankDetails ?? ""}
            />
          </Field>
          <Field label="Terms & conditions" className="sm:col-span-2">
            <Textarea name="terms" rows={4} defaultValue={org.terms ?? ""} />
          </Field>
        </CardContent>
      </Card>
      <div className="sticky bottom-4 flex justify-end">
        <Button size="lg" disabled={pending} className="shadow-lg">
          {pending ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
