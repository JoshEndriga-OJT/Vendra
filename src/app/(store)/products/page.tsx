import Link from "next/link";
import { CatalogSearch } from "@/components/store/catalog-search";
import { ProductGrid } from "@/components/store/product-card";
import { Empty } from "@/components/ui/field";
import { findProducts, getCategories, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shop" };

type Props = { searchParams: Promise<{ q?: string | string[]; category?: string | string[] }> };

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const category = typeof params.category === "string" ? params.category : "";
  const [products, categories, settings] = await Promise.all([findProducts({ q, category }), getCategories(), getSettings()]);
  const href = (slug: string) => `/products?${new URLSearchParams({ ...(q && { q }), ...(slug && { category: slug }) })}`;

  return (
    <div className="wrap py-10">
      <h1 className="page-title">Shop</h1>
      <CatalogSearch q={q} category={category} />
      <div className="my-4 flex gap-2 overflow-x-auto">
        {[{ slug: "", name: "All" }, ...categories].map((c) => (
          <Link key={c.slug} href={href(c.slug)} className={`pill ${c.slug === category ? "pill-active" : ""}`}>{c.name}</Link>
        ))}
      </div>
      {products.length ? (
        <ProductGrid products={products} currency={settings.currency} />
      ) : (
        <Empty title="No products found">
          <Link href="/products" className="text-indigo-600 underline">Clear filters</Link>
        </Empty>
      )}
    </div>
  );
}
