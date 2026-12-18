import { requireUser } from "@/lib/auth";
import { listProducts } from "@/lib/data";
import { RateCard } from "@/components/rate-card";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Rate card" };

export default async function Page() {
  const { org } = await requireUser();
  const products = await listProducts(org.id, true);
  return (
    <>
      <PageHeader
        title="Rate card"
        sub="One place for every price: material × machine × quality, with walk-in, dealer and corporate rates."
      />
      <RateCard products={products} />
    </>
  );
}
