export const dynamic = "force-dynamic";
import { z } from "zod";
import { adminRoute, ApiError, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { NEXT_STATUSES, ORDER_STATUSES } from "@/lib/orders";

export const PATCH = adminRoute(async (request, { id }) => {
  const { status } = await readJson(request, z.object({ status: z.enum(ORDER_STATUSES) }));
  const order = await db.order.findUnique({ where: { id }, select: { status: true } });
  if (!order) throw new ApiError(404, "Order not found");
  if (!NEXT_STATUSES[order.status].includes(status)) {
    throw new ApiError(409, `A ${order.status.toLowerCase()} order can't become ${status.toLowerCase()}`);
  }
  // Conditional on the old status so two admins cannot overwrite each other.
  const { count } = await db.order.updateMany({ where: { id, status: order.status }, data: { status } });
  if (!count) throw new ApiError(409, "This order was just updated elsewhere. Refresh and try again.");
  return { ok: true };
});
