import { z } from "zod";
import { urlField } from "./validation";

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`).default("");
const title = z.string().trim().min(1, "Required").max(120);

export const sectionSchemas = {
  hero: z.object({
    heading: title,
    subheading: text(240),
    buttonLabel: text(40),
    buttonLink: urlField.default(""),
    backgroundImageUrl: urlField.default(""),
  }),
  featured_products: z.object({
    sectionTitle: title,
    sectionSubtitle: text(240),
    maxItems: z.coerce.number().int().min(4, "Between 4 and 8").max(8, "Between 4 and 8"),
  }),
  promo_banner: z.object({
    badgeText: text(30),
    headline: title,
    description: text(240),
    codeText: text(30),
    buttonLabel: text(40),
    buttonLink: urlField.default(""),
  }),
  about_split: z.object({
    heading: title,
    bodyText: text(2000),
    imageUrl: urlField.default(""),
    imagePosition: z.enum(["left", "right"]),
    buttonLabel: text(40),
    buttonLink: urlField.default(""),
  }),
};

export type SectionType = keyof typeof sectionSchemas;
export type SectionContent<T extends SectionType> = z.infer<(typeof sectionSchemas)[T]>;
export const SECTION_TYPES = Object.keys(sectionSchemas) as SectionType[];

export const SECTION_LABELS: Record<SectionType, string> = {
  hero: "Hero",
  featured_products: "Featured products",
  promo_banner: "Promo banner",
  about_split: "About split",
};

export const SECTION_DEFAULTS: { [T in SectionType]: SectionContent<T> } = {
  hero: { heading: "Your headline", subheading: "", buttonLabel: "Shop now", buttonLink: "/products", backgroundImageUrl: "" },
  featured_products: { sectionTitle: "Featured products", sectionSubtitle: "", maxItems: 4 },
  promo_banner: { badgeText: "", headline: "Your promo", description: "", codeText: "", buttonLabel: "", buttonLink: "" },
  about_split: { heading: "About us", bodyText: "", imageUrl: "", imagePosition: "left", buttonLabel: "", buttonLink: "" },
};
