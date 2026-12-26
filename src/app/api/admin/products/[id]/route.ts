export const dynamic = "force-dynamic";
import { adminRoute, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { uniqueSlug } from "@/lib/slug";
import { productFlagsSchema, productSchema } from "@/lib/validation";

export const PUT = adminRoute(async (request, { id }) => {
  const data = await readJson(request, productSchema);
  const slug = await uniqueSlug("product", data.slug, data.name, id);
  await db.product.update({ where: { id }, data: { ...data, slug } });
  return { id };
});

export const PATCH = adminRoute(async (request, { id }) => {
  await db.product.update({ where: { id }, data: await readJson(request, productFlagsSchema) });
  return { id };
});

export const DELETE = adminRoute(async (_request, { id }) => {
  await db.product.delete({ where: { id } });
  return { ok: true };
});
