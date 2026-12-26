type Result<T> = { ok: true; data: T } | { ok: false; error: string };

/** Calls one of our JSON routes. Never throws: every failure comes back as a message to show. */
export async function sendJson<T>(url: string, body: unknown, method: "POST" | "PATCH" = "POST"): Promise<Result<T>> {
  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (response.ok) return { ok: true, data };
    return { ok: false, error: data.error ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, error: "Could not reach the store. Check your connection and try again." };
  }
}
