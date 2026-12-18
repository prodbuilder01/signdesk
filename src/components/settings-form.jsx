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

function Field({ label, id, hint, children, className }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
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
          <Field id="st-name" label="Shop name" className="sm:col-span-2">
            <Input id="st-name" name="name" defaultValue={org.name} />
          </Field>
          <Field id="st-gstin" label="GSTIN" hint="State is picked from the GSTIN automatically.">
            <Input
              id="st-gstin"
              aria-describedby="st-gstin-hint"
              name="gstin"
              className="uppercase"
              maxLength={15}
              defaultValue={org.gstin ?? ""}
            />
          </Field>
          <Field id="st-stateCode" label="State">
            <Select name="stateCode" defaultValue={org.stateCode}>
              <SelectTrigger id="st-stateCode" className="w-full">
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
          <Field id="st-phone" label="Phone">
            <Input id="st-phone" name="phone" inputMode="tel" defaultValue={org.phone ?? ""} />
          </Field>
          <Field id="st-email" label="Email">
            <Input id="st-email" name="email" type="email" defaultValue={org.email ?? ""} />
          </Field>
          <Field id="st-address" label="Address" className="sm:col-span-2">
            <Textarea id="st-address" name="address" rows={2} defaultValue={org.address ?? ""} />
          </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Getting paid</CardTitle>
          <CardDescription>Your UPI ID prints as a scan-to-pay QR for the exact balance due.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field id="st-upiId" label="UPI ID">
            <Input id="st-upiId" name="upiId" placeholder="yourshop@okhdfcbank" defaultValue={org.upiId ?? ""} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="st-quotePrefix" label="Quote prefix">
              <Input id="st-quotePrefix" name="quotePrefix" defaultValue={org.quotePrefix} />
            </Field>
            <Field id="st-invoicePrefix" label="Invoice prefix">
              <Input id="st-invoicePrefix" name="invoicePrefix" defaultValue={org.invoicePrefix} />
            </Field>
          </div>
          <Field id="st-bankDetails" label="Bank details" className="sm:col-span-2">
            <Textarea
              id="st-bankDetails"
              name="bankDetails"
              rows={2}
              placeholder="A/c 1234… · IFSC HDFC0001234 · HDFC Bank, Ameerpet"
              defaultValue={org.bankDetails ?? ""}
            />
          </Field>
          <Field id="st-terms" label="Terms & conditions" className="sm:col-span-2">
            <Textarea id="st-terms" name="terms" rows={4} defaultValue={org.terms ?? ""} />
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
