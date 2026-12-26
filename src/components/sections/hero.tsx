import type { SectionContent } from "@/lib/sections";
import { ButtonLink } from "./button-link";

export function Hero(c: SectionContent<"hero">) {
  return (
    <section className="relative isolate overflow-hidden bg-slate-900 text-white">
      {c.backgroundImageUrl && <img src={c.backgroundImageUrl} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-50" />}
      <div className="wrap py-24 md:py-36">
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight md:text-6xl">{c.heading}</h1>
        {c.subheading && <p className="mt-4 max-w-xl text-lg text-slate-200">{c.subheading}</p>}
        <div className="mt-8"><ButtonLink href={c.buttonLink} label={c.buttonLabel} className="btn-primary px-6 py-3" /></div>
      </div>
    </section>
  );
}
