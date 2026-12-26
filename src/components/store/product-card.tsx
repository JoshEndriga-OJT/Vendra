import Link from "next/link";
import { SafeImage } from "@/components/ui/safe-image";
import type { ProductView } from "@/lib/data";
import { Price } from "./price";

export function ProductGrid({ products, currency }: { products: ProductView[]; currency: string }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <Link href={`/products/${p.slug}`} className="card group block h-full overflow-hidden hover:shadow-lg">
            <div className="relative">
              <SafeImage src={p.imageUrl} alt={p.name} className="aspect-square w-full transition group-hover:scale-105" />
              <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-medium ${p.inStock ? "bg-emerald-100 text-emerald-800" : "bg-slate-900 text-white"}`}>
                {p.inStock ? "In stock" : "Sold out"}
              </span>
            </div>
            <div className="relative bg-white p-3">
              <p className="text-xs text-slate-500">{p.categoryName}</p>
              <h3 className="line-clamp-2 font-medium">{p.name}</h3>
              <Price price={p.price} compareAtPrice={p.compareAtPrice} currency={currency} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
