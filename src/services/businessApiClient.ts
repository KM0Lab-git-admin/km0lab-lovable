/**
 * Business API access through the `rewards-api` proxy. Public reads and the
 * two explicitly authorized OTP posts share the same connection settings.
 */
import { z } from "zod";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
export const BUSINESS_API_PROXY_URL = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/rewards-api` : "";

export type ApiLang = "ca" | "es" | "en";

export class RewardsApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "RewardsApiError";
  }
}

export class RewardsApiContractError extends Error {
  constructor(
    public readonly endpoint: string,
    public readonly issues: z.ZodIssue[],
  ) {
    super(
      `La respuesta de ${endpoint} no cumple el contrato: ${issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ")}`,
    );
    this.name = "RewardsApiContractError";
  }
}

/** A municipality's catalogue; the demo reads the demonstration town with `demo=true`. */
export interface PublicCatalogueParams {
  postalCode: string;
  lang?: ApiLang;
  demo?: boolean;
}

export function cataloguePath(endpoint: string, params: PublicCatalogueParams): string {
  const search = new URLSearchParams({ postal_code: params.postalCode });
  if (params.lang) search.set("lang", params.lang);
  if (params.demo) search.set("demo", "true");
  return `${endpoint}?${search.toString()}`;
}

export function businessApiHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    ...(SUPABASE_KEY ? { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } : {}),
  };
}

export async function getPublic<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(`${BUSINESS_API_PROXY_URL}${path}`, {
    headers: businessApiHeaders(),
  });
  if (!response.ok) throw new RewardsApiError(response.status, `API ${path} respondió ${response.status}`);
  const json: unknown = await response.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new RewardsApiContractError(path, parsed.error.issues);
  return parsed.data;
}
