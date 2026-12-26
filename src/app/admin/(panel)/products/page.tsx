import { ProductManager } from "@/components/admin/product-manager";
import { requireAdmin } from "@/lib/auth";
import { findProducts, getCategories, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await requireAdmin();
  const [products, categories, settings] = await Promise.all([findProducts(), getCategories(), getSettings()]);
  return <ProductManager products={products} categories={categories} currency={settings.currency} />;
}
