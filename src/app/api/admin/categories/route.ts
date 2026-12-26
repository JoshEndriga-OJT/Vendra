export const dynamic = "force-dynamic";
import { adminRoute, readJson } from "@/lib/api";
import { getCategories } from "@/lib/data";
import { db } from "@/lib/db";
import { uniqueSlug } from "@/lib/slug";
import { categorySchema } from "@/lib/validation";

export const GET = adminRoute(async () => getCategories());

export const POST = adminRoute(async (request) => {
  const data = await readJson(request, categorySchema);
  const slug = await uniqueSlug("category", data.slug, data.name);
  return db.category.create({ data: { ...data, slug } });
});
