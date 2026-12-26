export const dynamic = "force-dynamic";
import { adminRoute, readJson } from "@/lib/api";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { settingsSchema } from "@/lib/validation";

export const GET = adminRoute(async () => getSettings());

export const PUT = adminRoute(async (request) => {
  const data = await readJson(request, settingsSchema);
  return db.storeSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
});
