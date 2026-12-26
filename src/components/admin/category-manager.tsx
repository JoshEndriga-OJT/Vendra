"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Empty, Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { slugify } from "@/lib/format";
import { categorySchema } from "@/lib/validation";
import { ConfirmDialog } from "./confirm-dialog";
import { fieldMap } from "./field-map";
import { useAction } from "./use-action";

type Category = { id: string; name: string; slug: string; description: string; sortOrder: number; productCount: number };

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const remove = useAction();

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">Categories</h1>
        <button className="btn-primary" onClick={() => setEditing("new")}><Plus className="size-4" /> Add category</button>
      </div>
      {categories.length === 0 ? (
        <Empty title="No categories yet">Add one before creating products.</Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead><tr><th>Name</th><th>Slug</th><th>Products</th><th>Order</th><th /></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium">{c.name}</td>
                  <td className="text-slate-500">{c.slug}</td>
                  <td>{c.productCount}</td>
                  <td>{c.sortOrder}</td>
                  <td className="whitespace-nowrap text-right">
                    <button className="btn-icon" aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)}><Pencil className="size-4" /></button>
                    <button className="btn-icon text-rose-600" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}><Trash2 className="size-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <CategoryForm category={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete category"
          message={`Delete "${deleting.name}"? This can't be undone.`}
          pending={remove.pending}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            await remove.run(`/api/admin/categories/${deleting.id}`, "DELETE", undefined, "Category deleted");
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}

function CategoryForm({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const [form, setForm] = useState({
    name: category?.name ?? "",
    slug: category?.slug ?? "",
    description: category?.description ?? "",
    sortOrder: String(category?.sortOrder ?? 0),
  });
  const { run, pending, errors, setErrors } = useAction();
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = categorySchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldMap(parsed.error));
    const url = category ? `/api/admin/categories/${category.id}` : "/api/admin/categories";
    if (await run(url, category ? "PUT" : "POST", parsed.data, category ? "Category updated" : "Category created")) onClose();
  }

  return (
    <Modal title={category ? "Edit category" : "New category"} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Name" error={errors.name}>
          <input className="input" value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Slug" error={errors.slug} hint={category ? "Changing this changes the category link" : `Blank = ${slugify(form.name) || "generated from name"}`}>
          <input className="input" value={form.slug} onChange={(e) => set({ slug: e.target.value })} />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea className="input" rows={3} value={form.description} onChange={(e) => set({ description: e.target.value })} />
        </Field>
        <Field label="Sort order" error={errors.sortOrder}>
          <input type="number" min={0} className="input" value={form.sortOrder} onChange={(e) => set({ sortOrder: e.target.value })} />
        </Field>
        <button className="btn-primary w-full" disabled={pending}>{pending ? "Saving..." : "Save"}</button>
      </form>
    </Modal>
  );
}
