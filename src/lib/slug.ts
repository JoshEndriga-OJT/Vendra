import { ApiError } from "./api";
import { db } from "./db";
import { slugify } from "./format";

/** A typed slug must be free; a blank one is generated from the name with a numeric suffix. */
export async function uniqueSlug(model: "category" | "product", typed: string, name: string, ownId?: string) {
  const taken = async (slug: string) => {
    const where = { slug };
    const row = model === "category" ? await db.category.findUnique({ where }) : await db.product.findUnique({ where });
    return row !== null && row.id !== ownId;
  };
  if (typed) {
    if (await taken(typed)) throw new ApiError(409, "That slug is already in use", { slug: "Already in use" });
    return typed;
  }
  const base = slugify(name) || model;
  let slug = base;
  for (let n = 2; await taken(slug); n++) slug = `${base}-${n}`;
  return slug;
}
