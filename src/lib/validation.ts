import { z } from "zod";

// Shared by client forms and API routes.
const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const required = (max: number) => text(max).min(1, "Required");

const isWebUrl = (v: string) => /^https?:\/\//i.test(v) && URL.canParse(v);
const isLocalPath = (v: string) => /^\/(?![/\\])/.test(v);
/** Blocks javascript:, data: and protocol-relative URLs. */
export const urlField = text(2000).refine((v) => v === "" || isWebUrl(v) || isLocalPath(v), "Use an https:// URL or a path starting with /");

const money = z.coerce.number({ error: "Enter a number" }).positive("Must be greater than 0").max(9_999_999).multipleOf(0.01, "Use at most 2 decimals");
const slug = text(90).regex(/^$|^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only");

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Required").max(200),
});

export const settingsSchema = z.object({
  storeName: required(60),
  logoUrl: urlField,
  announcementText: text(160),
  announcementEnabled: z.boolean(),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "3-letter code, e.g. PHP"),
  contactEmail: z.union([z.literal(""), z.email("Enter a valid email")]),
  contactPhone: text(40),
  footerText: text(300),
});

export const categorySchema = z.object({
  name: required(60),
  slug,
  description: text(300),
  sortOrder: z.coerce.number().int("Whole number").min(0).max(9999),
});

export const productSchema = z
  .object({
    categoryId: required(40),
    name: required(120),
    slug,
    description: text(3000),
    price: money,
    compareAtPrice: z.preprocess((v) => (v === "" || v === undefined ? null : v), money.nullable()),
    imageUrl: urlField,
    inStock: z.boolean(),
    isFeatured: z.boolean(),
  })
  .refine((p) => p.compareAtPrice === null || p.compareAtPrice > p.price, {
    path: ["compareAtPrice"],
    message: "Must be higher than the price",
  });

export const productFlagsSchema = z
  .object({ inStock: z.boolean(), isFeatured: z.boolean() })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

export const checkoutSchema = z.object({
  customerName: required(100),
  customerEmail: z.string().trim().pipe(z.email("Enter a valid email")),
  customerPhone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
  shippingAddress: required(500),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"]),
  notes: text(500),
});

export const orderSchema = checkoutSchema.extend({
  items: z
    .array(z.object({ productId: required(40), quantity: z.number().int().min(1).max(99) }))
    .min(1, "Your cart is empty")
    .max(50),
  expectedTotal: z.number().nonnegative(),
});
