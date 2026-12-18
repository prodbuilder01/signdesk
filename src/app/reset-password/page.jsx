import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { AuthShell } from "@/components/auth-forms";
import { ResetPasswordForm } from "@/components/password-forms";
import { resetTokenValid } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Set a new password", robots: { index: false } };

export default async function Page({ searchParams }) {
  const token = typeof (await searchParams).token === "string" ? (await searchParams).token : "";
  const valid = await resetTokenValid(token);
  return (
    <AuthShell
      title={valid ? "Set a new password" : "This link has expired"}
      sub={valid ? "Choose a password you haven't used here before." : undefined}
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to log in
        </Link>
      }
    >
      {valid ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="grid gap-4">
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            Reset links work once and only for 30 minutes. Request a new one and use it right away.
          </p>
          <Button asChild className="h-10">
            <Link href="/forgot-password">Send a new link</Link>
          </Button>
        </div>
      )}
    </AuthShell>
  );
}
