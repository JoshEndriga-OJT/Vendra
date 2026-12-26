import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireAdmin();
  const [products, categories, sections, orders] = await Promise.all([
    db.product.count(),
    db.category.count({ where: { products: { some: {} } } }),
    db.pageSection.count({ where: { isEnabled: true } }),
    db.order.count({ where: { status: "PENDING" } }),
  ]);
  const stats = [
    { label: "Total products", value: products, href: "/admin/products" },
    { label: "Active categories", value: categories, href: "/admin/categories" },
    { label: "Enabled homepage sections", value: sections, href: "/admin/pages" },
    { label: "Pending orders", value: orders, href: "/admin/orders?status=PENDING" },
  ];
  return (
    <>
      <h1 className="page-title">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-5 hover:border-indigo-400">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-2 text-3xl font-bold">{s.value}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
