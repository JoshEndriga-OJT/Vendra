import { ProductGrid } from "@/components/store/product-card";
import { findProducts } from "@/lib/data";
import type { SectionContent } from "@/lib/sections";

export async function FeaturedProducts({ currency, ...c }: SectionContent<"featured_products"> & { currency: string }) {
  const products = await findProducts({ featured: true, take: c.maxItems });
  if (!products.length) return null;
  return (
    <section className="wrap py-14">
      <h2 className="text-2xl font-bold tracking-tight">{c.sectionTitle}</h2>
      {c.sectionSubtitle && <p className="text-slate-500">{c.sectionSubtitle}</p>}
      <div className="mt-6"><ProductGrid products={products} currency={currency} /></div>
    </section>
  );
}
