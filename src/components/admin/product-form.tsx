"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import type { ProductView } from "@/lib/data";
import { slugify } from "@/lib/format";
import { productSchema } from "@/lib/validation";
import { fieldMap } from "./field-map";
import { ImageField } from "./image-field";
import { Toggle } from "./toggle";
import { useAction } from "./use-action";

type Props = { product: ProductView | null; categories: { id: string; name: string }[]; onClose: () => void };

export function ProductForm({ product, categories, onClose }: Props) {
  const [form, setForm] = useState({
    categoryId: product?.categoryId ?? categories[0]?.id ?? "",
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    price: product ? String(product.price) : "",
    compareAtPrice: product?.compareAtPrice ? String(product.compareAtPrice) : "",
    imageUrl: product?.imageUrl ?? "",
    inStock: product?.inStock ?? true,
    isFeatured: product?.isFeatured ?? false,
  });
  const { run, pending, errors, setErrors } = useAction();
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = productSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldMap(parsed.error));
    const url = product ? `/api/admin/products/${product.id}` : "/api/admin/products";
    if (await run(url, product ? "PUT" : "POST", parsed.data, product ? "Product updated" : "Product created")) onClose();
  }

  return (
    <Modal title={product ? "Edit product" : "New product"} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Name" error={errors.name}>
          <input className="input" value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Slug" error={errors.slug} hint={product ? "Changing this breaks old links" : `Blank = ${slugify(form.name) || "generated from name"}`}>
          <input className="input" value={form.slug} onChange={(e) => set({ slug: e.target.value })} />
        </Field>
        <Field label="Category" error={errors.categoryId}>
          <select className="input" value={form.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price" error={errors.price}>
            <input type="number" step="0.01" min="0" className="input" value={form.price} onChange={(e) => set({ price: e.target.value })} />
          </Field>
          <Field label="Compare-at price" error={errors.compareAtPrice} hint="Optional">
            <input type="number" step="0.01" min="0" className="input" value={form.compareAtPrice} onChange={(e) => set({ compareAtPrice: e.target.value })} />
          </Field>
        </div>
        <Field label="Description" error={errors.description}>
          <textarea className="input" rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} />
        </Field>
        <ImageField label="Image URL" value={form.imageUrl} error={errors.imageUrl} onChange={(imageUrl) => set({ imageUrl })} />
        <div className="flex gap-6 text-sm">
          <span className="flex items-center gap-2"><Toggle label="In stock" checked={form.inStock} onChange={(inStock) => set({ inStock })} /> In stock</span>
          <span className="flex items-center gap-2"><Toggle label="Featured" checked={form.isFeatured} onChange={(isFeatured) => set({ isFeatured })} /> Featured</span>
        </div>
        <button className="btn-primary w-full" disabled={pending}>{pending ? "Saving..." : "Save"}</button>
      </form>
    </Modal>
  );
}
