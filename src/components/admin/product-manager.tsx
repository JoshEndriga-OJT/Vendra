"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Empty } from "@/components/ui/field";
import { SafeImage } from "@/components/ui/safe-image";
import type { ProductView } from "@/lib/data";
import { formatMoney } from "@/lib/format";
import { ConfirmDialog } from "./confirm-dialog";
import { ProductForm } from "./product-form";
import { Toggle } from "./toggle";
import { useAction } from "./use-action";

type Props = { products: ProductView[]; categories: { id: string; name: string }[]; currency: string };

export function ProductManager({ products, categories, currency }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState<ProductView | "new" | null>(null);
  const [deleting, setDeleting] = useState<ProductView | null>(null);
  const action = useAction();

  const q = query.trim().toLowerCase();
  const visible = products.filter((p) => (!category || p.categoryId === category) && p.name.toLowerCase().includes(q));
  const patch = (p: ProductView, data: object) => action.run(`/api/admin/products/${p.id}`, "PATCH", data, `${p.name} updated`);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title mb-0">Products</h1>
        <button className="btn-primary" disabled={!categories.length} onClick={() => setEditing("new")}><Plus className="size-4" /> Add product</button>
      </div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input className="input sm:max-w-xs" placeholder="Search products" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="input sm:max-w-xs" aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {visible.length === 0 ? (
        <Empty title={products.length ? "No products match" : "No products yet"}>
          {!categories.length && "Create a category first."}
        </Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>In stock</th><th>Featured</th><th /></tr></thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex min-w-48 items-center gap-3">
                      <SafeImage src={p.imageUrl} alt="" className="size-10 shrink-0 rounded-md" />
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td>{p.categoryName}</td>
                  <td>{formatMoney(p.price, currency)}</td>
                  <td><Toggle label={`${p.name} in stock`} checked={p.inStock} disabled={action.pending} onChange={(inStock) => patch(p, { inStock })} /></td>
                  <td><Toggle label={`${p.name} featured`} checked={p.isFeatured} disabled={action.pending} onChange={(isFeatured) => patch(p, { isFeatured })} /></td>
                  <td className="whitespace-nowrap text-right">
                    <button className="btn-icon" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Pencil className="size-4" /></button>
                    <button className="btn-icon text-rose-600" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><Trash2 className="size-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <ProductForm product={editing === "new" ? null : editing} categories={categories} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete "${deleting.name}"? Past orders keep their record of it.`}
          pending={action.pending}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            await action.run(`/api/admin/products/${deleting.id}`, "DELETE", undefined, "Product deleted");
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
