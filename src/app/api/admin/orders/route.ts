export const dynamic = "force-dynamic";
import { adminRoute } from "@/lib/api";
import { db } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/orders";

export const GET = adminRoute(async (request) => {
  const requested = new URL(request.url).searchParams.get("status");
  const status = ORDER_STATUSES.find((s) => s === requested);
  return db.order.findMany({ where: { status }, include: { items: true }, orderBy: { createdAt: "desc" }, take: 200 });
});
