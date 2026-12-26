/** Resolves ?next= to a URL on this site. Anything pointing elsewhere becomes the home page. */
export function safeRedirect(next: string | null, requestUrl: string): URL {
  const base = new URL("/", requestUrl);
  try {
    const target = new URL(next ?? "/", base);
    return target.origin === base.origin ? target : base;
  } catch {
    return base;
  }
}
