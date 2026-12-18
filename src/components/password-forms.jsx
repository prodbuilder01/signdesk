"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { changePassword, requestPasswordReset, resetPassword } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Label + input + an error shown right under the field it belongs to (HIG › Writing: error near the problem). */
function PwField({ id, name, label, autoComplete, error, hint, type = "password", ...rest }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        className="h-10"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...rest}
      />
      {error ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function Banner({ tone, children }) {
  const Icon = tone === "error" ? AlertCircle : CheckCircle2;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          : "flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
      }
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

const fieldError = (state, field) => (state?.field === field ? state.error : undefined);
const formError = (state) => (state?.error && !state?.field ? state.error : undefined);

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  if (state?.ok)
    return (
      <div className="grid gap-4">
        <Banner tone="ok">{state.ok}</Banner>
        <p className="text-sm text-muted-foreground">Didn&apos;t get it? Check spam, or wait a minute and try again.</p>
        <Button asChild variant="outline" className="h-10">
          <Link href="/login">Back to log in</Link>
        </Button>
      </div>
    );
  return (
    <form action={action} className="grid gap-4" noValidate>
      <PwField
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@shop.com"
        required
        autoFocus
        error={fieldError(state, "email")}
      />
      {formError(state) && <Banner tone="error">{formError(state)}</Banner>}
      <Button type="submit" size="lg" className="h-10 w-full text-sm" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" /> Sending link…
          </>
        ) : (
          "Send reset link"
        )}
      </Button>
    </form>
  );
}

export function ResetPasswordForm({ token }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  if (state?.expired)
    return (
      <div className="grid gap-4">
        <Banner tone="error">{state.error}</Banner>
        <Button asChild className="h-10">
          <Link href="/forgot-password">Send a new link</Link>
        </Button>
      </div>
    );
  return (
    <form action={action} className="grid gap-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <PwField
        id="password"
        name="password"
        label="New password"
        autoComplete="new-password"
        minLength={8}
        required
        autoFocus
        hint="At least 8 characters."
        error={fieldError(state, "password")}
      />
      <PwField
        id="confirm"
        name="confirm"
        label="Confirm new password"
        autoComplete="new-password"
        required
        error={fieldError(state, "confirm")}
      />
      {formError(state) && <Banner tone="error">{formError(state)}</Banner>}
      <Button type="submit" size="lg" className="h-10 w-full text-sm" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" /> Saving…
          </>
        ) : (
          "Set new password"
        )}
      </Button>
      <p className="text-xs text-muted-foreground">You&apos;ll be signed out on all other devices.</p>
    </form>
  );
}

export function ChangePasswordCard() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  const formRef = useRef(null);
  useEffect(() => {
    if (state?.ok) {
      toast.success(state.ok);
      formRef.current?.reset();
    }
  }, [state]);
  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-4" aria-hidden /> Password
        </CardTitle>
        <CardDescription>Changing it signs you out on every other phone and computer.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-3" noValidate>
          <PwField
            id="current-password"
            name="current"
            label="Current password"
            autoComplete="current-password"
            required
            error={fieldError(state, "current")}
          />
          <PwField
            id="new-password"
            name="password"
            label="New password"
            autoComplete="new-password"
            minLength={8}
            required
            hint="At least 8 characters."
            error={fieldError(state, "password")}
          />
          <PwField
            id="confirm-password"
            name="confirm"
            label="Confirm new password"
            autoComplete="new-password"
            required
            error={fieldError(state, "confirm")}
          />
          {formError(state) && (
            <div className="sm:col-span-3">
              <Banner tone="error">{formError(state)}</Banner>
            </div>
          )}
          <div className="sm:col-span-3">
            <Button type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="animate-spin" /> Changing…
                </>
              ) : (
                "Change password"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
