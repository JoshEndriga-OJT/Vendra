import { RenderSection } from "@/components/sections/render-section";
import { Empty } from "@/components/ui/field";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [sections, settings] = await Promise.all([
    db.pageSection.findMany({ where: { isEnabled: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    getSettings(),
  ]);
  if (!sections.length) {
    return <div className="wrap py-20"><Empty title="This store is being set up">Check back soon.</Empty></div>;
  }
  return sections.map((s) => <RenderSection key={s.id} id={s.id} type={s.type} content={s.contentJson} currency={settings.currency} />);
}
