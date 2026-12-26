export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { publicRoute } from "@/lib/api";
import { SESSION_COOKIE } from "@/lib/session-token";

export const POST = publicRoute(async () => {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
});
