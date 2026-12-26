export const dynamic = "force-dynamic";
import { publicRoute } from "@/lib/api";
import { findProducts } from "@/lib/data";

export const GET = publicRoute(async (request) => {
  const params = new URL(request.url).searchParams;
  const ids = params.get("ids");
  return findProducts({
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    ids: ids === null ? undefined : ids.split(",").filter(Boolean),
  });
});
