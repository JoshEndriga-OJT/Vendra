import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AddToCart } from "@/components/store/add-to-cart";
import { Price } from "@/components/store/price";
import { SafeImage } from "@/components/ui/safe-image";
import { getSettings, toProductView } from "@/lib/data";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
const getProduct = cache((slug: string) => db.product.findUnique({ where: { slug }, include: { category: true } }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return { title: product?.name ?? "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const row = await getProduct((await params).slug);
  if (!row) notFound();
  const p = toProductView(row);
  const { currency } = await getSettings();

  return (
    <div className="wrap grid gap-8 py-10 md:grid-cols-2">
      <SafeImage src={p.imageUrl} alt={p.name} className="aspect-square w-full rounded-3xl" />
      <div className="space-y-4">
        <p className="text-sm text-slate-500">{p.categoryName}</p>
        <h1 className="text-3xl font-bold tracking-tight">{p.name}</h1>
        <div className="text-2xl"><Price price={p.price} compareAtPrice={p.compareAtPrice} currency={currency} /></div>
        <p className={`text-sm font-medium ${p.inStock ? "text-emerald-700" : "text-rose-600"}`}>{p.inStock ? "In stock" : "Out of stock"}</p>
        <p className="whitespace-pre-line text-slate-600">{p.description}</p>
        <AddToCart productId={p.id} inStock={p.inStock} />
      </div>
    </div>
  );
}
