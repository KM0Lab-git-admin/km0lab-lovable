/** Public town artwork, read through the same CORS proxy as the rewards catalogue. */
import { z } from "zod";
import { BUSINESS_API_HOST } from "@/lib/businessApi";
import { RewardsApiError, RewardsApiContractError } from "@/services/businessApiClient";
import type { TownChoice, TownChoiceTown } from "@/types/territory";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const BASE_URL = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/rewards-api` : "";
const ART_STORAGE_PREFIX = "km0_town_art:";

/** Last server-provided URL, available synchronously even before a request starts. */
export function getCachedTownArtUrl(postalCode: string): string | null {
  try {
    return localStorage.getItem(`${ART_STORAGE_PREFIX}${postalCode.trim()}`);
  } catch {
    return null;
  }
}

function rememberTownArtUrl(postalCode: string, artUrl: string | null): void {
  try {
    const key = `${ART_STORAGE_PREFIX}${postalCode.trim()}`;
    if (artUrl) localStorage.setItem(key, artUrl);
    else localStorage.removeItem(key);
  } catch { /* Artwork remains usable when browser storage is unavailable. */ }
}

export const publicTownResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
  postal_codes: z.array(z.string()).optional(),
  art_url: z.string().nullable().optional(),
});

/** Decorative only: unavailable, older or invalid responses never fail the screen. */
export async function getTownArtUrl(postalCode: string): Promise<string | null> {
  const search = new URLSearchParams({ postal_code: postalCode });
  const path = `/api/v1/towns/public?${search.toString()}`;
  try {
    const authHeaders: Record<string, string> = SUPABASE_KEY
      ? { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
      : {};
    const response = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...authHeaders },
    });
    if (!response.ok) {
      if (response.status === 404) rememberTownArtUrl(postalCode, null);
      throw new RewardsApiError(response.status, `API ${path} respondió ${response.status}`);
    }
    const json: unknown = await response.json();
    const parsed = publicTownResponseSchema.safeParse(json);
    if (!parsed.success) {
      throw new RewardsApiContractError(path, parsed.error.issues);
    }
    const artUrl = parsed.data.art_url ? new URL(parsed.data.art_url, BUSINESS_API_HOST).href : null;
    rememberTownArtUrl(postalCode, artUrl);
    return artUrl;
  } catch {
    return null;
  }
}
const localitySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
  postal_codes: z.array(z.string()).optional(),
  art_url: z.string().nullable().optional(),
});

const townListEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  municipality_id: z.string().nullable().optional(),
  municipality_name: z.string().nullable().optional(),
  locality_id: z.string().nullable().optional(),
  postal_codes: z.array(z.string()).optional(),
  art_url: z.string().nullable().optional(),
  localities: z.array(localitySchema).optional(),
});

export const townListResponseSchema = z.array(townListEntrySchema);
type TownListEntry = z.infer<typeof townListEntrySchema>;

const absoluteArt = (artUrl: string | null | undefined): string | null => artUrl ? new URL(artUrl, BUSINESS_API_HOST).href : null;
const sortKey = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** The API repeats a grouped municipality once per town; this folds it into one choice. */
export function toTownChoices(entries: TownListEntry[]): TownChoice[] {
  const byMunicipality = new Map<string, TownListEntry[]>();
  for (const entry of entries) {
    const key = entry.municipality_id ?? entry.id;
    byMunicipality.set(key, [...(byMunicipality.get(key) ?? []), entry]);
  }
  const choices = [...byMunicipality.entries()].map(([id, group]): TownChoice => {
    const first = group[0];
    const localities = first.localities ?? [];
    const isGroup = localities.length > 1 || group.length > 1;
    const towns: TownChoiceTown[] = localities.length > 1
      ? localities.map(locality => ({ id: locality.id, name: locality.name, postalCodes: locality.postal_codes ?? [], artUrl: absoluteArt(locality.art_url) }))
      : group.map(entry => ({ id: entry.locality_id ?? entry.id, name: entry.name, postalCodes: entry.postal_codes ?? [], artUrl: absoluteArt(entry.art_url) }));
    return { id, name: isGroup ? first.municipality_name ?? first.name : first.name, artUrl: towns[0]?.artUrl ?? null, towns };
  });
  return choices.sort((a, b) => sortKey(a.name).localeCompare(sortKey(b.name)));
}

const CHOICES_STORAGE_KEY = "km0_town_choices";

/** Last valid town list, offered synchronously; blocked storage or invalid content is ignored. */
export function getCachedTownChoices(): TownChoice[] | null {
  try {
    const raw = localStorage.getItem(CHOICES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = townListResponseSchema.safeParse(JSON.parse(raw));
    return parsed.success ? toTownChoices(parsed.data) : null;
  } catch {
    return null;
  }
}

function rememberTownList(entries: TownListEntry[]): void {
  try {
    localStorage.setItem(CHOICES_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage unavailable: the list still works without remembering it.
  }
}

/** Selectable towns; failures throw so the list can show its error state. */
export async function listTownChoices(): Promise<TownChoice[]> {
  const path = "/api/v1/towns";
  const authHeaders: Record<string, string> = SUPABASE_KEY
    ? { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
    : {};
  const response = await fetch(`${BASE_URL}${path}`, { headers: { "Content-Type": "application/json", ...authHeaders } });
  if (!response.ok) throw new RewardsApiError(response.status, `API ${path} respondió ${response.status}`);
  const json: unknown = await response.json();
  const parsed = townListResponseSchema.safeParse(json);
  if (!parsed.success) throw new RewardsApiContractError(path, parsed.error.issues);
  rememberTownList(parsed.data);
  return toTownChoices(parsed.data);
}
