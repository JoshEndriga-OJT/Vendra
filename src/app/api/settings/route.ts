export const dynamic = "force-dynamic";
import { publicRoute } from "@/lib/api";
import { getSettings } from "@/lib/data";

export const GET = publicRoute(async () => getSettings());
