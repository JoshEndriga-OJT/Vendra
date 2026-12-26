import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";

const DEFAULT_SETTINGS = {
  id: 1,
  storeName: "Vendra",
  logoUrl: "",
  announcementText: "",
  announcementEnabled: false,
  currency: "PHP",
  contactEmail: "",
  contactPhone: "",
  footerText: "",
};

export const getSettings = cache(async () => (await db.storeSettings.findUnique({ where: { id: 1 } })) ?? DEFAULT_SETTINGS);

export function toProductView(p: Prisma.ProductGetPayload<{ include: { category: true } }>) {
  return {
    id: p.id,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price.toNumber(),
    compareAtPrice: p.compareAtPrice?.toNumber() ?? null,
    imageUrl: p.imageUrl,
    inStock: p.inStock,
    isFeatured: p.isFeatured,
  };
}
export type ProductView = ReturnType<typeof toProductView>;

export async function findProducts(filter: { q?: string; category?: string; ids?: string[]; featured?: boolean; take?: number } = {}) {
  const q = filter.q?.trim().slice(0, 80);
  const rows = await db.product.findMany({
    where: {
      ...(filter.ids && { id: { in: filter.ids.slice(0, 50) } }),
      ...(filter.featured && { isFeatured: true }),
      ...(filter.category && { category: { slug: filter.category } }),
      ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }),
    },
    include: { category: true },
    orderBy: [{ createdAt: "desc" }, { name: "asc" }],
    take: filter.take,
  });
  return rows.map(toProductView);
}

export const getCategories = () => db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
