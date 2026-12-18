import { requireUser } from "@/lib/auth";
import { getDoc, listCustomers, listProducts, toProduct } from "@/lib/data";
import { DocBuilder } from "@/components/doc-builder";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "New" };

export default async function NewDoc({ searchParams }) {
  const { org } = await requireUser();
  const sp = await searchParams;
  const kind = sp.kind === "invoice" ? "invoice" : "quote";
  const [rows, customers] = await Promise.all([listProducts(org.id), listCustomers(org.id)]);
  // "Duplicate" support: /app/new?from=<docId>
  const from = typeof sp.from === "string" ? await getDoc(org.id, sp.from) : null;
  const pre = !from && typeof sp.customer === "string" ? customers.find((c) => c.id === sp.customer) : undefined;
  const preCustomer = pre
    ? {
        name: pre.name,
        phone: pre.phone,
        gstin: pre.gstin,
        address: pre.address,
        stateCode: pre.stateCode ?? org.stateCode,
        tier: pre.tier,
        discountPct: Number(pre.discountPct),
      }
    : undefined;
  return (
    <>
      <PageHeader title={kind === "quote" ? "New quote" : "New invoice"} sub="Prices update live as you type." />
      <DocBuilder
        initial={{
          kind,
          customerId: from?.customerId ?? pre?.id,
          customer: from?.customer ?? preCustomer,
          placeOfSupply: from?.placeOfSupply ?? preCustomer?.stateCode,
          inputs: from?.inputs,
          extraDiscount: from ? Number(from.extraDiscount) : 0,
          notes: from?.notes,
          withGst: from ? from.totals.withGst !== false : undefined,
          rounding: from?.totals.rounding,
        }}
        products={rows.map(toProduct)}
        addonIds={rows.filter((r) => r.isAddon).map((r) => r.id)}
        customers={customers.map((c) => ({ ...c, discountPct: Number(c.discountPct) }))}
        orgState={org.stateCode}
        orgHasGstin={!!org.gstin}
      />
    </>
  );
}
