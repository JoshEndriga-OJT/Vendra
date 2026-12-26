"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Trash2 } from "lucide-react";
import { Empty, Field } from "@/components/ui/field";
import { SafeImage } from "@/components/ui/safe-image";
import { useToast } from "@/components/ui/toast";
import { clearCart, setQuantity, useCart } from "@/lib/cart";
import { request, RequestError } from "@/lib/client";
import type { ProductView } from "@/lib/data";
import { formatMoney } from "@/lib/format";
import { checkoutSchema } from "@/lib/validation";
import { Quantity } from "./quantity";

const INITIAL = { customerName: "", customerPhone: "", customerEmail: "", shippingAddress: "", paymentMethod: "COD", notes: "" };

export function CartView({ currency }: { currency: string }) {
  const cart = useCart();
  const toast = useToast();
  const ids = cart.map((l) => l.productId).sort().join(",");
  const [loaded, setLoaded] = useState<{ ids: string; products: ProductView[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [orderCode, setOrderCode] = useState("");

  // Always price the cart from current server data.
  const load = useCallback(async (key: string) => {
    try {
      const products = await request<ProductView[]>(`/api/products?ids=${encodeURIComponent(key)}`);
      setLoaded({ ids: key, products });
      setFailed(false);
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (!ids) return;
    let cancelled = false;
    request<ProductView[]>(`/api/products?ids=${encodeURIComponent(ids)}`).then(
      (products) => {
        if (cancelled) return;
        setLoaded({ ids, products });
        setFailed(false);
      },
      (error) => {
        console.error(error);
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [ids]);

  if (orderCode) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-emerald-500" />
        <h2 className="mt-3 text-xl font-bold">Order received</h2>
        <p className="mt-2 text-slate-500">Keep this confirmation code:</p>
        <p className="my-3 font-mono text-2xl font-bold">{orderCode}</p>
        <p className="text-sm text-slate-500">The store will contact you to confirm delivery and payment.</p>
        <Link href="/products" className="btn-primary mt-5">Continue shopping</Link>
      </div>
    );
  }
  if (!cart.length) {
    return (
      <Empty title="Your cart is empty">
        <Link href="/products" className="btn-primary mt-2">Browse products</Link>
      </Empty>
    );
  }
  if (failed) {
    return (
      <Empty title="Couldn't load your cart">
        <button className="btn-secondary mt-2" onClick={() => load(ids)}>Try again</button>
      </Empty>
    );
  }
  if (!loaded || loaded.ids !== ids) return <div className="h-48 animate-pulse rounded-2xl bg-slate-200" aria-label="Loading cart" />;

  const rows = cart.map((line) => ({ line, product: loaded.products.find((p) => p.id === line.productId) }));
  const blocked = rows.some((r) => !r.product?.inStock);
  const subtotal = rows.reduce((sum, r) => sum + Math.round((r.product?.price ?? 0) * 100) * r.line.quantity, 0) / 100;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = checkoutSchema.safeParse(form);
    if (!parsed.success) {
      return setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
    }
    setErrors({});
    setPending(true);
    try {
      const order = await request<{ orderCode: string }>("/api/orders", "POST", { ...parsed.data, items: cart, expectedTotal: subtotal });
      setOrderCode(order.orderCode);
      clearCart();
    } catch (error) {
      if (error instanceof RequestError) setErrors(error.fields);
      toast(error instanceof Error ? error.message : "Could not place your order", "error");
      await load(ids);
    } finally {
      setPending(false);
    }
  }

  const bind = (name: keyof typeof INITIAL) => ({
    className: "input",
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <ul className="space-y-3">
        {rows.map(({ line, product }) => (
          <li key={line.productId} className="card flex gap-4 p-3">
            <SafeImage src={product?.imageUrl ?? ""} alt="" className="size-20 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{product?.name ?? "No longer available"}</p>
              {product && <p className="text-sm text-slate-500">{formatMoney(product.price, currency)}</p>}
              {!product?.inStock && <p className="text-sm text-rose-600">Remove this item to check out</p>}
              <div className="mt-2 flex items-center gap-2">
                {product?.inStock && <Quantity value={line.quantity} onChange={(q) => setQuantity(line.productId, q)} />}
                <button className="btn-icon text-rose-600" aria-label={`Remove ${product?.name ?? "item"}`} onClick={() => setQuantity(line.productId, 0)}><Trash2 className="size-4" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={submit} noValidate className="card space-y-4 p-5">
        <div className="flex justify-between text-lg font-bold">
          <span>Subtotal</span>
          <span>{formatMoney(subtotal, currency)}</span>
        </div>
        <Field label="Name" error={errors.customerName}><input autoComplete="name" {...bind("customerName")} /></Field>
        <Field label="Phone" error={errors.customerPhone}><input type="tel" autoComplete="tel" {...bind("customerPhone")} /></Field>
        <Field label="Email" error={errors.customerEmail}><input type="email" autoComplete="email" {...bind("customerEmail")} /></Field>
        <Field label="Shipping address" error={errors.shippingAddress}><textarea rows={3} autoComplete="street-address" {...bind("shippingAddress")} /></Field>
        <Field label="Payment method" error={errors.paymentMethod}>
          <select {...bind("paymentMethod")}>
            <option value="COD">Cash on delivery</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
          </select>
        </Field>
        <Field label="Notes (optional)" error={errors.notes}><textarea rows={2} {...bind("notes")} /></Field>
        <button className="btn-primary w-full py-3" disabled={pending || blocked}>{pending ? "Placing order..." : "Place order"}</button>
        <p className="text-xs text-slate-500">Demo checkout: no payment is collected.</p>
      </form>
    </div>
  );
}
