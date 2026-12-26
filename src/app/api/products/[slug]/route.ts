export const dynamic = "force-dynamic";
import { ApiError, publicRoute } from "@/lib/api";
import { toProductView } from "@/lib/data";
import { db } from "@/lib/db";

export const GET = publicRoute(async (_request, { slug }) => {
  const product = await db.product.findUnique({ where: { slug }, include: { category: true } });
  if (!product) throw new ApiError(404, "Product not found");
  return toProductView(product);
});
