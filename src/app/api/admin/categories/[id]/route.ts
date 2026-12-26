export const dynamic = "force-dynamic";
import { adminRoute, ApiError, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { uniqueSlug } from "@/lib/slug";
import { categorySchema } from "@/lib/validation";

export const PUT = adminRoute(async (request, { id }) => {
  const data = await readJson(request, categorySchema);
  const slug = await uniqueSlug("category", data.slug, data.name, id);
  return db.category.update({ where: { id }, data: { ...data, slug } });
});

export const DELETE = adminRoute(async (_request, { id }) => {
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) throw new ApiError(409, `Move or delete its ${count} product(s) first`);
  await db.category.delete({ where: { id } });
  return { ok: true };
});
