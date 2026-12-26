import { SectionBuilder } from "@/components/admin/section-builder";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomepageBuilderPage() {
  await requireAdmin();
  const sections = await db.pageSection.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <SectionBuilder
      sections={sections.map((s) => ({
        id: s.id,
        type: s.type,
        isEnabled: s.isEnabled,
        content: (s.contentJson ?? {}) as Record<string, unknown>,
      }))}
    />
  );
}
