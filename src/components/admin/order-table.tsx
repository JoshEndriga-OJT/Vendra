"use client";

import { Empty } from "@/components/ui/field";
import { formatMoney } from "@/lib/format";
import { NEXT_STATUSES, type OrderStatus } from "@/lib/orders";
import { useAction } from "./use-action";

type Order = {
  id: string;
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: "COD" | "BANK_TRANSFER";
  status: OrderStatus;
  currency: string;
  totalAmount: number;
  notes: string;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; unitPrice: number }[];
};

export function OrderTable({ orders }: { orders: Order[] }) {
  const { run, pending } = useAction();
  if (!orders.length) return <Empty title="No orders here yet" />;

  return (
    <div className="card overflow-x-auto">
      <table className="table">
        <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="align-top">
              <td className="whitespace-nowrap">
                <p className="font-mono font-medium">{o.orderCode}</p>
                <p className="text-slate-500">{o.createdAt}</p>
                <p className="text-slate-500">{o.paymentMethod === "COD" ? "Cash on delivery" : "Bank transfer"}</p>
              </td>
              <td className="min-w-52">
                <p className="font-medium">{o.customerName}</p>
                <p className="text-slate-500">{o.customerPhone} · {o.customerEmail}</p>
                <p className="text-slate-500">{o.shippingAddress}</p>
                {o.notes && <p className="italic text-slate-500">Note: {o.notes}</p>}
              </td>
              <td className="min-w-40">
                {o.items.map((i) => <p key={i.id}>{i.quantity} × {i.productName}</p>)}
              </td>
              <td className="whitespace-nowrap font-medium">{formatMoney(o.totalAmount, o.currency)}</td>
              <td>
                <select
                  className="input w-36"
                  aria-label={`Status of ${o.orderCode}`}
                  value={o.status}
                  disabled={pending || !NEXT_STATUSES[o.status].length}
                  onChange={(e) => run(`/api/admin/orders/${o.id}`, "PATCH", { status: e.target.value }, "Order status updated")}
                >
                  {[o.status, ...NEXT_STATUSES[o.status]].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
