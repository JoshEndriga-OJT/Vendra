export const dynamic = "force-dynamic";
import { adminRoute, ApiError, readJson } from "@/lib/api";
import { findProducts } from "@/lib/data";
import { db } from "@/lib/db";
import { uniqueSlug } from "@/lib/slug";
import { productSchema } from "@/lib/validation";

export const GET = adminRoute(async () => findProducts());

export const POST = adminRoute(async (request) => {
  const data = await readJson(request, productSchema);
  if (!(await db.category.findUnique({ where: { id: data.categoryId } }))) {
    throw new ApiError(422, "Pick a category", { categoryId: "Category not found" });
  }
  const slug = await uniqueSlug("product", data.slug, data.name);
  const { id } = await db.product.create({ data: { ...data, slug } });
  return { id };
});
