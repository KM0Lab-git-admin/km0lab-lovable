/**
 * Business API host (production, read-only from this prototype).
 * The only place in `src/` that names it; the proxy keeps its own copy.
 */
export const BUSINESS_API_HOST = "https://api.km0lab.com";

/** The API serves images as relative paths; `<img>` loads them straight from the host. */
export function toBusinessApiUrl(path: string | null | undefined): string | null {
  return path ? new URL(path, BUSINESS_API_HOST).href : null;
}
