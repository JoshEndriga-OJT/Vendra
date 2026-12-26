import { sectionSchemas, type SectionType } from "@/lib/sections";
import { AboutSplit } from "./about-split";
import { FeaturedProducts } from "./featured-products";
import { Hero } from "./hero";
import { PromoBanner } from "./promo-banner";

type Props = { id: string; type: SectionType; content: unknown; currency: string };

/** Invalid stored content skips that section instead of breaking the homepage. */
export function RenderSection({ id, type, content, currency }: Props) {
  const invalid = (error: unknown) => {
    console.error(`Invalid content in section ${id}`, error);
    return null;
  };
  switch (type) {
    case "hero": {
      const r = sectionSchemas.hero.safeParse(content);
      return r.success ? <Hero {...r.data} /> : invalid(r.error);
    }
    case "featured_products": {
      const r = sectionSchemas.featured_products.safeParse(content);
      return r.success ? <FeaturedProducts {...r.data} currency={currency} /> : invalid(r.error);
    }
    case "promo_banner": {
      const r = sectionSchemas.promo_banner.safeParse(content);
      return r.success ? <PromoBanner {...r.data} /> : invalid(r.error);
    }
    case "about_split": {
      const r = sectionSchemas.about_split.safeParse(content);
      return r.success ? <AboutSplit {...r.data} /> : invalid(r.error);
    }
  }
}
