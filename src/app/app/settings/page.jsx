import { requireUser } from "@/lib/auth";
import { SettingsForm } from "@/components/settings-form";
import { ChangePasswordCard } from "@/components/password-forms";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Settings" };

export default async function Page() {
  const { org } = await requireUser();
  return (
    <>
      <PageHeader title="Settings" sub="These details print on every quote and invoice." />
      <SettingsForm org={org} />
      <div className="mt-6">
        <ChangePasswordCard />
      </div>
    </>
  );
}
