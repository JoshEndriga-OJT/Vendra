export const dynamic = "force-dynamic";
import { z } from "zod";
import { adminRoute, ApiError, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { sectionSchemas } from "@/lib/sections";

export const PUT = adminRoute(async (request, { id }) => {
  const section = await db.pageSection.findUnique({ where: { id } });
  if (!section) throw new ApiError(404, "Section not found");
  const { content } = await readJson(request, z.object({ content: z.record(z.string(), z.unknown()) }));
  return db.pageSection.update({ where: { id }, data: { contentJson: sectionSchemas[section.type].parse(content) } });
});

export const PATCH = adminRoute(async (request, { id }) => {
  const data = await readJson(request, z.object({ isEnabled: z.boolean() }));
  return db.pageSection.update({ where: { id }, data });
});

export const DELETE = adminRoute(async (_request, { id }) => {
  await db.pageSection.delete({ where: { id } });
  return { ok: true };
});
