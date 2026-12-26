export const dynamic = "force-dynamic";
import { publicRoute } from "@/lib/api";
import { getCategories } from "@/lib/data";

export const GET = publicRoute(async () => getCategories());
