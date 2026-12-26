export const dynamic = "force-dynamic";
import { randomBytes } from "node:crypto";
import { ApiError, publicRoute, rateLimit, readJson } from "@/lib/api";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { orderSchema } from "@/lib/validation";

export const POST = publicRoute(async (request) => {
  rateLimit(request, "order", 10, 10 * 60_000);
  const { items, expectedTotal, ...customer } = await readJson(request, orderSchema);

  const quantities = new Map<string, number>();
  for (const item of items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);

  // Prices and stock always come from the database, never from the client.
  const products = await db.product.findMany({ where: { id: { in: [...quantities.keys()] } } });
  if (products.length !== quantities.size || products.some((p) => !p.inStock)) {
    throw new ApiError(409, "Some items are no longer available. Please review your cart.");
  }

  const lines = products.map((p) => ({
    productId: p.id,
    productName: p.name,
    unitPrice: p.price,
    quantity: quantities.get(p.id)!,
  }));
  const totalCents = lines.reduce((sum, l) => sum + Math.round(l.unitPrice.toNumber() * 100) * l.quantity, 0);
  if (totalCents !== Math.round(expectedTotal * 100)) {
    throw new ApiError(409, "Prices changed since you opened your cart. Please review the new total.");
  }

  const order = await db.order.create({
    data: {
      ...customer,
      orderCode: `VND-${randomBytes(5).toString("hex").toUpperCase()}`,
      currency: (await getSettings()).currency,
      totalAmount: totalCents / 100,
      items: { create: lines },
    },
    select: { orderCode: true },
  });
  return Response.json(order, { status: 201 });
});
