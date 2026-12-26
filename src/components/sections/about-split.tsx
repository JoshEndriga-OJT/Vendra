import { SafeImage } from "@/components/ui/safe-image";
import type { SectionContent } from "@/lib/sections";
import { ButtonLink } from "./button-link";

export function AboutSplit(c: SectionContent<"about_split">) {
  return (
    <section className="wrap grid items-center gap-8 py-14 md:grid-cols-2">
      {c.imageUrl && (
        <SafeImage src={c.imageUrl} alt={c.heading} className={`aspect-[4/3] w-full rounded-3xl ${c.imagePosition === "right" ? "md:order-2" : ""}`} />
      )}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{c.heading}</h2>
        <p className="mt-4 whitespace-pre-line text-slate-600">{c.bodyText}</p>
        <div className="mt-6"><ButtonLink href={c.buttonLink} label={c.buttonLabel} /></div>
      </div>
    </section>
  );
}
