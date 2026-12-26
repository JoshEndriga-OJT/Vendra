"use client";

export class RequestError extends Error {
  constructor(
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function request<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new RequestError("Network error. Check your connection and try again.");
  });
  const data = await response.json().catch(() => null);
  if (response.status === 401 && url.startsWith("/api/admin")) window.location.assign("/admin/login");
  if (!response.ok) throw new RequestError(data?.error ?? "Request failed", data?.fields);
  return data as T;
}
