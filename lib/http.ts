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

export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T>> {
  const body = await request.json().catch(() => {
    throw new HttpError(400, "Invalid request body.");
  });
  const result = schema.safeParse(body);
  if (!result.success) throw new HttpError(400, result.error.issues[0].message);
  return result.data;
}

/** Vercel overwrites x-forwarded-for, so clients cannot spoof it there. */
export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const { data, error } = await createAdminClient().rpc("check_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  if (!data) throw new HttpError(429, "Too many attempts. Please try again in a few minutes.");
}
