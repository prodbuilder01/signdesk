import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell, LoginForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Log in" };

export default async function Page() {
  if (await getCurrentUser()) redirect("/app");
  return (
    <AuthShell
      title="Welcome back"
      sub="Log in to quote, bill and track jobs."
      footer={
        <>
          New to PrintFlow?{" "}
          <Link href="/signup" className="font-medium text-primary hover:underline">
            Create your shop
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
