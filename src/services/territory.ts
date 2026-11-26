import { SCOPE_DEFINITIONS } from "@/data/territories";
import { MOCK_POSTAL_CODES } from "@/data/mockPostalCodes";
import { getCachedTownArtUrl, getTownArtUrl } from "@/services/townsApi";
import type { Territory, Town, TownChoice } from "@/types/territory";

const CHOICE_STORAGE_KEY = "km0_town_choice";

/** Remembers the last chosen API option so its towns form the scope of codes absent from example data. */
export function rememberTownChoice(choice: TownChoice): void {
  try { localStorage.setItem(CHOICE_STORAGE_KEY, JSON.stringify(choice)); } catch { /* The scope falls back to example data. */ }
}

export function forgetTownChoice(): void {
  try { localStorage.removeItem(CHOICE_STORAGE_KEY); } catch { /* Nothing stored. */ }
}

function readTownChoice(): TownChoice | null {
  try {
    const raw = localStorage.getItem(CHOICE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TownChoice) : null;
  } catch {
    return null;
  }
}

function territoryFromChoice(cp: string): Territory | null {
  const choice = readTownChoice();
  if (!choice || !Array.isArray(choice.towns)) return null;
  const towns: Town[] = choice.towns.filter(town => town.postalCodes.length > 0).map(town => ({ id: town.id, name: town.name, postalCodes: town.postalCodes, artUrl: town.artUrl ?? getCachedTownArtUrl(town.postalCodes[0]) }));
  const home = towns.find(town => town.postalCodes.includes(cp));
  if (!home) return null;
  return { scopeId: `choice-${choice.id}`, scopeName: choice.name, homeTownId: home.id, towns: orderTowns(towns, home.id) };
}

const slug = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function orderTowns(towns: Town[], homeTownId: string): Town[] {
  const home = towns.find(town => town.id === homeTownId);
  const rest = towns.filter(town => town.id !== homeTownId).sort((a, b) => a.name.localeCompare(b.name, "ca"));
  return home ? [home, ...rest] : rest;
}

async function withTownArt(towns: Town[]): Promise<Town[]> {
  const results = await Promise.allSettled(towns.map(town => {
    const postalCode = town.postalCodes[0];
    return postalCode ? getTownArtUrl(postalCode) : Promise.resolve(null);
  }));
  return towns.map((town, index) => {
    const result = results[index];
    const rememberedArt = getCachedTownArtUrl(town.postalCodes[0] ?? "");
    return { ...town, artUrl: result?.status === "fulfilled" ? result.value ?? rememberedArt : rememberedArt };
  });
}

/** Local metadata and remembered server artwork are available before the API responds. */
export function resolveTerritory(postalCode: string): Territory | null {
  const cp = postalCode.trim();
  const scope = SCOPE_DEFINITIONS.find(def => def.towns.some(town => town.postalCodes.includes(cp)));
  if (scope) {
    const home = scope.towns.find(town => town.postalCodes.includes(cp));
    if (!home) return null;
    return { scopeId: scope.scopeId, scopeName: scope.scopeName, homeTownId: home.id, towns: orderTowns(scope.towns, home.id).map(town => ({ ...town, artUrl: getCachedTownArtUrl(town.postalCodes[0] ?? "") })) };
  }
  const name = MOCK_POSTAL_CODES[cp];
  if (!name) return territoryFromChoice(cp);
  const id = slug(name);
  const postalCodes = Object.keys(MOCK_POSTAL_CODES).filter(code => MOCK_POSTAL_CODES[code] === name);
  return { scopeId: `town-${id}`, scopeName: name, homeTownId: id, towns: [{ id, name, postalCodes, artUrl: getCachedTownArtUrl(postalCodes[0] ?? cp) }] };
}

/** Example metadata enriched by the public API; production keeps this async signature. */
export async function getTerritory(postalCode: string): Promise<Territory | null> {
  const territory = resolveTerritory(postalCode);
  if (!territory) return null;
  await new Promise(resolve => setTimeout(resolve, 150));
  return { ...territory, towns: await withTownArt(territory.towns) };
}
