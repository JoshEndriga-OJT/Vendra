import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session-token";

// Convenience redirect only. Admin pages and API routes each check the session themselves.
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();
  const userId = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  return userId ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = { matcher: ["/admin/:path*"] };
