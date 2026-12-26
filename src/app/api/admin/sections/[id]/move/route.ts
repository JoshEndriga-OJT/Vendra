export const dynamic = "force-dynamic";
import { z } from "zod";
import { adminRoute, ApiError, readJson } from "@/lib/api";
import { db } from "@/lib/db";

export const POST = adminRoute(async (request, { id }) => {
  const { direction } = await readJson(request, z.object({ direction: z.enum(["up", "down"]) }));
  await db.$transaction(async (tx) => {
    const sections = await tx.pageSection.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
    const from = sections.findIndex((s) => s.id === id);
    if (from === -1) throw new ApiError(404, "Section not found");
    const to = from + (direction === "up" ? -1 : 1);
    if (to < 0 || to >= sections.length) return;
    [sections[from], sections[to]] = [sections[to], sections[from]];
    // Renumber everything so duplicate or gapped values repair themselves.
    for (const [sortOrder, section] of sections.entries()) {
      if (section.sortOrder !== sortOrder) await tx.pageSection.update({ where: { id: section.id }, data: { sortOrder } });
    }
  });
  return { ok: true };
});
