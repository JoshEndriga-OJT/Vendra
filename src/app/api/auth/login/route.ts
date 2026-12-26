export const dynamic = "force-dynamic";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ApiError, publicRoute, rateLimit, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/lib/session-token";
import { loginSchema } from "@/lib/validation";

// Compared against when the email is unknown, so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("vendra-dummy-password", 12);

export const POST = publicRoute(async (request) => {
  rateLimit(request, "login", 10, 10 * 60_000);
  const { email, password } = await readJson(request, loginSchema);
  const user = await db.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new ApiError(401, "Wrong email or password");

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, await signSession(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
});
