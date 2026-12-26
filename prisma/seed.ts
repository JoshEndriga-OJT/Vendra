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
  if (!email || password.length < 6 || password === LOCAL_ADMIN.password) {
    throw new Error("Set ADMIN_EMAIL and a private ADMIN_PASSWORD (6+ characters) for a non-local database");
  }
  return { email, password };
}

const categories = [
  { slug: "cues", name: "Cues", description: "Playing and break cues" },
  { slug: "balls-table", name: "Balls & Table", description: "Ball sets and table care" },
  { slug: "accessories", name: "Accessories", description: "Chalk, gloves, cases and tip care" },
];

// [slug, category, name, price, compareAtPrice, featured, inStock, description]
const products: [string, string, string, number, number | null, boolean, boolean, string][] = [
  ["maple-playing-cue", "cues", "Maple Playing Cue", 2499, 2999, true, true, "58-inch two-piece maple cue with a smooth taper for everyday play."],
  ["break-cue", "cues", "Power Break Cue", 2999, null, true, true, "Stiff two-piece break cue with a hard tip for a solid opening shot."],
  ["pool-ball-set", "balls-table", "Pool Ball Set", 1899, null, true, true, "16-piece set: 15 numbered balls and one cue ball."],
  ["triangle-rack", "balls-table", "Triangle Rack", 249, null, false, true, "Sturdy triangle rack for eight-ball setups."],
  ["table-brush", "balls-table", "Table Cloth Brush", 329, null, false, true, "Soft bristles that lift chalk dust without pulling the cloth."],
  ["cue-chalk-pack", "accessories", "Cue Chalk (12 pieces)", 180, 220, true, true, "A box of twelve blue chalk cubes."],
  ["billiard-glove", "accessories", "Billiard Glove", 199, null, false, true, "Three-finger stretch glove for a smoother bridge."],
  ["cue-case", "accessories", "Hard Cue Case", 1299, 1499, false, true, "Padded hard case that holds one butt and two shafts."],
  ["tip-repair-kit", "accessories", "Tip Repair Kit", 399, null, false, false, "Shaper, scuffer and spare tips for basic maintenance."],
];

// Free-to-use photos from pexels.com. Products without one use the drawings in public/seed.
const photos: Record<string, string> = {
  "maple-playing-cue": "https://images.pexels.com/photos/6504667/pexels-photo-6504667.jpeg?auto=compress&cs=tinysrgb&w=900",
  "break-cue": "https://images.pexels.com/photos/36186302/pexels-photo-36186302.jpeg?auto=compress&cs=tinysrgb&w=900",
  "pool-ball-set": "https://images.pexels.com/photos/7403780/pexels-photo-7403780.jpeg?auto=compress&cs=tinysrgb&w=900",
  "triangle-rack": "https://images.pexels.com/photos/6253975/pexels-photo-6253975.jpeg?auto=compress&cs=tinysrgb&w=900",
  "cue-chalk-pack": "https://images.pexels.com/photos/31616783/pexels-photo-31616783.jpeg?auto=compress&cs=tinysrgb&w=900",
};

const sections: { type: SectionType; contentJson: object }[] = [
  {
    type: "hero",
    contentJson: {"heading": "Gear up for your next rack", "subheading": "Cues, chalk, balls and table accessories for casual and serious players.", "buttonLabel": "Shop now", "buttonLink": "/products", "backgroundImageUrl": "https://images.pexels.com/photos/7403778/pexels-photo-7403778.jpeg?auto=compress&cs=tinysrgb&w=1600"},
  },
  {
    type: "featured_products",
    contentJson: {"sectionTitle": "Featured gear", "sectionSubtitle": "Popular picks for your next game", "maxItems": 4},
  },
  {
    type: "promo_banner",
    contentJson: {"badgeText": "Limited", "headline": "Rack up savings", "description": "Sample promo: mention this code in your order notes.", "codeText": "RACK10", "buttonLabel": "Browse gear", "buttonLink": "/products"},
  },
  {
    type: "about_split",
    contentJson: {"heading": "Built for the table", "bodyText": "From the opening break to the final eight ball.\nSimple gear, fair prices and honest descriptions.", "imageUrl": "https://images.pexels.com/photos/6254491/pexels-photo-6254491.jpeg?auto=compress&cs=tinysrgb&w=1200", "imagePosition": "right", "buttonLabel": "See the catalog", "buttonLink": "/products"},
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
      storeName: "Corner Pocket Billiards",
      announcementText: "Demo store: orders are not processed or fulfilled",
      footerText: "Demo store for portfolio use. Orders are not processed or fulfilled.",
      contactEmail: "hello@example.com",
      contactPhone: "",
      announcementEnabled: true,
      currency: "PHP",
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
        data: { slug, categoryId: ids[category], name, price, compareAtPrice, isFeatured, inStock, description, imageUrl: photos[slug] ?? `/seed/${slug}.svg` },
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
