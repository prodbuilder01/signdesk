import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDoc, listCustomers, listProducts, toProduct } from "@/lib/data";
import { DocBuilder } from "@/components/doc-builder";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Edit" };

export default async function EditDoc({ params }) {
  const { org } = await requireUser();
  const { id } = await params;
  const d = await getDoc(org.id, id);
  if (!d) notFound();
  const [rows, customers] = await Promise.all([listProducts(org.id, true), listCustomers(org.id)]);
  // Keep inactive items that this document uses, hide other inactive ones.
  const used = new Set(d.inputs.flatMap((i) => [i.productId, ...(i.addonIds ?? [])]));
  const visible = rows.filter((r) => r.active || used.has(r.id));
  return (
    <>
      <PageHeader title={`Edit ${d.kind} ${d.number}`} />
      <DocBuilder
        initial={{
          id: d.id,
          kind: d.kind,
          customerId: d.customerId,
          customer: d.customer,
          placeOfSupply: d.placeOfSupply,
          inputs: d.inputs,
          extraDiscount: Number(d.extraDiscount),
          notes: d.notes,
          withGst: d.totals.withGst !== false,
          rounding: d.totals.rounding,
        }}
        products={visible.map(toProduct)}
        addonIds={visible.filter((r) => r.isAddon).map((r) => r.id)}
        customers={customers.map((c) => ({ ...c, discountPct: Number(c.discountPct) }))}
        orgState={org.stateCode}
        orgHasGstin={!!org.gstin}
      />
    </>
  );
}
