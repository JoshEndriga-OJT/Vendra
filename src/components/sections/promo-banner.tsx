import type { SectionContent } from "@/lib/sections";
import { ButtonLink } from "./button-link";

export function PromoBanner(c: SectionContent<"promo_banner">) {
  return (
    <section className="wrap py-8">
      <div className="rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white">
        {c.badgeText && <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase">{c.badgeText}</span>}
        <h2 className="mt-3 text-3xl font-bold">{c.headline}</h2>
        {c.description && <p className="mx-auto mt-2 max-w-xl text-indigo-100">{c.description}</p>}
        {c.codeText && <p className="mt-4 inline-block rounded-lg border border-dashed border-white/60 px-4 py-2 font-mono">{c.codeText}</p>}
        <div className="mt-6"><ButtonLink href={c.buttonLink} label={c.buttonLabel} className="btn-secondary" /></div>
      </div>
    </section>
  );
}
