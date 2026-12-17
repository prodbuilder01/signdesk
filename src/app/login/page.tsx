import { redirect } from "next/navigation";
import { AuthShell, LoginForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Log in" };

export default async function Page() {
  if (await getCurrentUser()) redirect("/app");
  return <AuthShell title="Welcome back"><LoginForm /></AuthShell>;
}
