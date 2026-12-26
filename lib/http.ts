import "server-only";
import type { z } from "zod";
import { createAdminClient } from "./supabase/admin";

/** An error whose message is safe to show to the client. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Runs a handler. Expected errors keep their message; anything else is logged and hidden. */
export async function handle(label: string, fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof HttpError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(`[${label}]`, error);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/** Reads the body as text, and stops as soon as it passes the limit. */
export async function readBody(request: Request, maxBytes: number): Promise<string> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (request.body) {
    for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
      size += chunk.byteLength;
      if (size > maxBytes) throw new HttpError(413, "Request is too large.");
      chunks.push(chunk);
    }
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T>> {
  // Other sites cannot send JSON here without a CORS preflight, which we never allow.
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new HttpError(415, "Send the request as JSON.");
  }
  const raw = await readBody(request, 32 * 1024);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new HttpError(400, "Invalid request body.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new HttpError(400, result.error.issues[0].message);
  return result.data;
}

/** Vercel overwrites x-forwarded-for, so clients cannot spoof it there. */
export function clientIp(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  // One IPv6 customer controls a whole /64, so limit by that prefix.
  return ip.split(":").slice(0, 4).join(":").slice(0, 64);
}

export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const { data, error } = await createAdminClient().rpc("check_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  if (!data) throw new HttpError(429, "Too many attempts. Please try again in a few minutes.");
}
