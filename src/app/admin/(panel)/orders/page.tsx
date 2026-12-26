import Link from "next/link";
import { OrderTable } from "@/components/admin/order-table";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status: requested } = await searchParams;
  const status = ORDER_STATUSES.find((s) => s === requested);
  const orders = await db.order.findMany({ where: { status }, include: { items: true }, orderBy: { createdAt: "desc" }, take: 200 });

  return (
    <>
      <h1 className="page-title">Orders</h1>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link key={s ?? "ALL"} href={s ? `/admin/orders?status=${s}` : "/admin/orders"} className={`pill ${s === status ? "pill-active" : ""}`}>
            {s ?? "ALL"}
          </Link>
        ))}
      </div>
      <OrderTable
        orders={orders.map((o) => ({
          ...o,
          totalAmount: o.totalAmount.toNumber(),
          createdAt: o.createdAt.toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" }),
          items: o.items.map((i) => ({ id: i.id, productName: i.productName, quantity: i.quantity, unitPrice: i.unitPrice.toNumber() })),
        }))}
      />
    </>
  );
}
