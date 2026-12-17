import { redirect } from "next/navigation";
import { AuthShell, SignupForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Start free trial" };

export default async function Page() {
  if (await getCurrentUser()) redirect("/app");
  return <AuthShell title="Create your shop"><SignupForm /></AuthShell>;
}
