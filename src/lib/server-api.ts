/** Resolve the server-side API origin used by Server Components and metadata routes. */
export function getServerApiBaseUrl(): string | null {
  const configured = process.env.API_PROXY_TARGET || process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!configured) return null;

  try {
    const url = new URL(configured);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin + url.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}
