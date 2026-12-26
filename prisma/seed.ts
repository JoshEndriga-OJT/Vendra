import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient, type SectionType } from "../src/generated/prisma/client";

// Safe to re-run: existing rows are left untouched.
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL in .env");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const LOCAL_ADMIN = { email: "admin@vendra.local", password: "vendra-demo-123" };

function adminCredentials() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(connectionString!).hostname);
  if (!email && !password && isLocal) return LOCAL_ADMIN;
  if (!email || password.length < 10 || password === LOCAL_ADMIN.password) {
    throw new Error("Set ADMIN_EMAIL and a private ADMIN_PASSWORD (10+ characters) for a non-local database");
  }
  return { email, password };
}

const categories = [
  { slug: "apparel", name: "Apparel", description: "Everyday wear" },
  { slug: "home-living", name: "Home & Living", description: "Pieces for your space" },
  { slug: "accessories", name: "Accessories", description: "Carry and wear" },
];

// [slug, category, name, price, compareAtPrice, featured, inStock, description]
const products: [string, string, string, number, number | null, boolean, boolean, string][] = [
  ["classic-cotton-tee", "apparel", "Classic Cotton Tee", 449, 599, true, true, "Soft, breathable 100% cotton tee with a relaxed fit."],
  ["everyday-hoodie", "apparel", "Everyday Hoodie", 1299, null, true, true, "Midweight fleece hoodie for cool evenings."],
  ["linen-button-shirt", "apparel", "Linen Button Shirt", 999, null, false, true, "Light linen blend that stays comfortable in the heat."],
  ["ceramic-mug", "home-living", "Stoneware Coffee Mug", 349, null, true, true, "350 ml glazed stoneware mug, microwave safe."],
  ["scented-candle", "home-living", "Soy Wax Candle", 399, 499, false, true, "Hand-poured soy candle with about 40 hours of burn time."],
  ["desk-lamp", "home-living", "Minimal Desk Lamp", 1599, 1899, true, true, "Adjustable lamp with warm white light."],
  ["canvas-tote", "accessories", "Canvas Tote Bag", 299, null, true, true, "Heavy canvas tote with an inside pocket."],
  ["leather-wallet", "accessories", "Slim Leather Wallet", 899, 1099, false, true, "Holds six cards and folded bills."],
  ["steel-bottle", "accessories", "Insulated Steel Bottle", 749, null, false, false, "600 ml bottle that keeps drinks cold for 24 hours."],
];

const sections: { type: SectionType; contentJson: object }[] = [
  {
    type: "hero",
    contentJson: { heading: "Good things for everyday living", subheading: "Thoughtfully picked apparel, home pieces and accessories.", buttonLabel: "Shop now", buttonLink: "/products", backgroundImageUrl: "/seed/hero.svg" },
  },
  {
    type: "featured_products",
    contentJson: { sectionTitle: "Featured picks", sectionSubtitle: "What customers are loving right now", maxItems: 4 },
  },
  {
    type: "promo_banner",
    contentJson: { badgeText: "Limited", headline: "Payday sale", description: "Mention this code in your order notes.", codeText: "PAYDAY10", buttonLabel: "Browse deals", buttonLink: "/products" },
  },
  {
    type: "about_split",
    contentJson: { heading: "Made to be used", bodyText: "We choose items that hold up to daily life.\nSimple design, fair prices, and honest descriptions.", imageUrl: "/seed/about.svg", imagePosition: "right", buttonLabel: "See the catalog", buttonLink: "/products" },
  },
];

async function main() {
  const admin = adminCredentials();
  await db.user.upsert({
    where: { email: admin.email },
    update: {},
    create: { email: admin.email, name: "Store Admin", passwordHash: await bcrypt.hash(admin.password, 12) },
  });

  await db.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      storeName: "Vendra",
      announcementText: "Free delivery on orders over ₱1,500 within Metro Manila",
      announcementEnabled: true,
      currency: "PHP",
      contactEmail: "hello@example.com",
      contactPhone: "+63 900 000 0000",
      footerText: "A Vendra demo store.",
    },
  });

  // Sample catalog and sections only go into an empty store, so deleted items never come back.
  if ((await db.category.count()) === 0) {
    const ids: Record<string, string> = {};
    for (const [sortOrder, c] of categories.entries()) {
      ids[c.slug] = (await db.category.create({ data: { ...c, sortOrder } })).id;
    }
    for (const [slug, category, name, price, compareAtPrice, isFeatured, inStock, description] of products) {
      await db.product.create({
        data: { slug, categoryId: ids[category], name, price, compareAtPrice, isFeatured, inStock, description, imageUrl: `/seed/${slug}.svg` },
      });
    }
  }
  if ((await db.pageSection.count()) === 0) {
    await db.pageSection.createMany({ data: sections.map((s, sortOrder) => ({ ...s, sortOrder })) });
  }
  console.log(`Seed complete. Admin: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
