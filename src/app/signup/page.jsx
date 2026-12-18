import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell, SignupForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Start free trial" };

export default async function Page() {
  if (await getCurrentUser()) redirect("/app");
  return (
    <AuthShell
      title="Create your shop"
      sub="14-day free trial of Pro. Setup takes about 3 minutes."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
