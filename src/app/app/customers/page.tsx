import { requireUser } from "@/lib/auth";
import { balanceOf, listCustomers, listDocs } from "@/lib/data";
import { Customers } from "@/components/customers";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Customers" };

export default async function Page() {
  const { org } = await requireUser();
  const [customers, invoices] = await Promise.all([listCustomers(org.id), listDocs(org.id, "invoice")]);
  const dues: Record<string, number> = {};
  for (const d of invoices) if (d.customerId) dues[d.customerId] = (dues[d.customerId] ?? 0) + balanceOf(d);
  return (
    <>
      <PageHeader title="Customers" sub="Set each customer's price list once — every quote uses it automatically." />
      <Customers customers={customers} dues={dues} />
    </>
  );
}
