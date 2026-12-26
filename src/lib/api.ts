import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin } from "./auth";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

type Context = { params: Promise<Record<string, string>> };
type Handler = (request: Request, params: Record<string, string>) => Promise<unknown>;

/** Rejects cross-site writes. Browsers always send Origin on cross-origin POST/PUT/PATCH/DELETE. */
function assertSameOrigin(request: Request) {
  if (request.method === "GET") return;
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!URL.canParse(origin) || new URL(origin).host !== host) throw new ApiError(403, "Cross-site request blocked");
}

function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message, fields: error.fields }, { status: error.status });
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json({ error: "Please check the highlighted fields", fields: fieldErrors(error) }, { status: 422 });
  }
  const code = (error as { code?: string } | null)?.code;
  if (code === "P2002") return NextResponse.json({ error: "That value is already in use" }, { status: 409 });
  if (code === "P2025") return NextResponse.json({ error: "Record not found. It may have been deleted." }, { status: 404 });
  if (code === "P2003") return NextResponse.json({ error: "This record is linked to other data" }, { status: 409 });
  console.error(error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export function fieldErrors(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[issue.path.join(".")] ??= issue.message;
  return fields;
}

export function publicRoute(handler: Handler) {
  return async (request: Request, context: Context) => {
    try {
      assertSameOrigin(request);
      const result = await handler(request, await context.params);
      return result instanceof Response ? result : NextResponse.json(result);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export function adminRoute(handler: Handler) {
  return publicRoute(async (request, params) => {
    if (!(await getAdmin())) throw new ApiError(401, "Your session expired. Please sign in again.");
    return handler(request, params);
  });
}

export async function readJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const body = await request.json().catch(() => {
    throw new ApiError(400, "Invalid request body");
  });
  return schema.parse(body);
}

// Best effort only: memory is per serverless instance. Use a shared store for real traffic.
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimit(request: Request, bucket: string, limit: number, windowMs: number) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) hits.set(key, { count: 1, reset: now + windowMs });
  else if (++entry.count > limit) throw new ApiError(429, "Too many attempts. Please wait a few minutes.");
}
