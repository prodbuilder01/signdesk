import Link from "next/link";
import { AuthShell } from "@/components/auth-forms";
import { ForgotPasswordForm } from "@/components/password-forms";

export const metadata = { title: "Reset password" };

export default function Page() {
  return (
    <AuthShell
      title="Forgot your password?"
      sub="Enter the email you signed up with and we'll send you a link to set a new one."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
