import { afterEach, describe, expect, it, vi } from "vitest";
import fixture from "@/data/fixtures/towns-list.json";
import { listTownChoices } from "@/services/townsApi";
import { getTerritory, rememberTownChoice, resolveTerritory } from "@/services/territory";

const respond = (body: unknown, status = 200) => vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body), { status }));
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

describe("listTownChoices", () => {
  it("folds Baix Montseny into one choice and sorts alphabetically", async () => {
    respond(fixture);
    const choices = await listTownChoices();
    expect(choices.map(choice => choice.name)).toEqual(["Baix Montseny", "Blanes", "Malgrat de Mar"]);
    expect(choices[0].towns.map(town => town.name)).toEqual(["Breda", "Hostalric", "Riells i Viabrea"]);
    expect(choices[0].artUrl).toMatch(/^https:\/\/api\.uat\.km0lab\.com\/api\/v1\/towns\/localities\/.+\?v=\d+$/);
    expect(choices[0].towns[2].artUrl).toBeNull();
    expect(choices[1].towns).toHaveLength(1);
  });
  it("ignores accents and case when ordering and tolerates missing fields", async () => {
    respond([{ id: "z", name: "zeta" }, { id: "a", name: "Àvila" }]);
    const choices = await listTownChoices();
    expect(choices.map(choice => choice.name)).toEqual(["Àvila", "zeta"]);
    expect(choices[0].towns[0]).toEqual({ id: "a", name: "Àvila", postalCodes: [], artUrl: null });
  });
  it("throws on 404, network error and invalid JSON", async () => {
    respond({ detail: "x" }, 404);
    await expect(listTownChoices()).rejects.toThrow();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("offline"));
    await expect(listTownChoices()).rejects.toThrow();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("not json", { status: 200 }));
    await expect(listTownChoices()).rejects.toThrow();
  });
});

describe("chosen territory", () => {
  it("builds the scope from the chosen option for codes outside example data", async () => {
    rememberTownChoice({ id: "m", name: "Grup", artUrl: null, towns: [
      { id: "a", name: "Alfa", postalCodes: ["99001"], artUrl: null },
      { id: "b", name: "Beta", postalCodes: ["99002"], artUrl: null },
      { id: "c", name: "Gamma", postalCodes: [], artUrl: null },
    ] });
    const territory = resolveTerritory("99001");
    expect(territory?.homeTownId).toBe("a");
    expect(territory?.towns.map(town => town.name)).toEqual(["Alfa", "Beta"]);
    expect(resolveTerritory("99003")).toBeNull();
  });
  it("choosing Baix Montseny gives three towns with the first as reference", async () => {
    respond(fixture);
    const [baix] = await listTownChoices();
    rememberTownChoice(baix);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 404 }));
    const territory = await getTerritory(baix.towns[0].postalCodes[0]);
    expect(territory?.towns).toHaveLength(3);
    expect(territory?.towns[0].name).toBe("Breda");
    expect(territory?.homeTownId).toBe(territory?.towns[0].id);
  });
});
