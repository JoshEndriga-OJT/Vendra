export const dynamic = "force-dynamic";
import { z } from "zod";
import { adminRoute, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { SECTION_DEFAULTS, SECTION_TYPES, type SectionType } from "@/lib/sections";

export const GET = adminRoute(async () => db.pageSection.findMany({ orderBy: { sortOrder: "asc" } }));

export const POST = adminRoute(async (request) => {
  const { type } = await readJson(request, z.object({ type: z.enum(SECTION_TYPES as [SectionType, ...SectionType[]]) }));
  const last = await db.pageSection.aggregate({ _max: { sortOrder: true } });
  // New sections start hidden so placeholder text never appears on the live storefront.
  return db.pageSection.create({
    data: { type, sortOrder: (last._max.sortOrder ?? -1) + 1, isEnabled: false, contentJson: SECTION_DEFAULTS[type] },
  });
});
