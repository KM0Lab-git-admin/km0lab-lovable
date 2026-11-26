import { act } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTownChoices } from "@/hooks/use-town-choices";
import { getCachedTownChoices } from "@/services/townsApi";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const entry = (id: string, name: string) => ({ id, name, municipality_id: id, postal_codes: ["0"], art_url: null });
const ok = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
type State = ReturnType<typeof useTownChoices>;
const history: State[] = [];
beforeEach(() => { localStorage.clear(); history.length = 0; });
afterEach(() => vi.restoreAllMocks());

function mount() {
  const Probe = () => { history.push(useTownChoices()); return null; };
  const root = createRoot(document.createElement("div"));
  act(() => root.render(<QueryClientProvider client={new QueryClient()}><Probe /></QueryClientProvider>));
  return root;
}
const tick = () => act(async () => { await new Promise(r => setTimeout(r, 20)); });

describe("remembered town choices", () => {
  it("paints the remembered list first and updates it when the response differs", async () => {
    localStorage.setItem("km0_town_choices", JSON.stringify([entry("a", "Alfa")]));
    let release: () => void = () => undefined;
    vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise(resolve => { release = () => resolve(new Response(JSON.stringify([entry("a", "Alfa"), entry("b", "Beta")]), { status: 200 })); }));
    const root = mount();
    expect(history[0].loading).toBe(false);
    expect(history[0].choices.map(c => c.name)).toEqual(["Alfa"]);
    expect(history.some(h => h.loading)).toBe(false);
    release();
    await vi.waitFor(async () => { await tick(); expect(history.at(-1)?.choices.map(c => c.name)).toEqual(["Alfa", "Beta"]); });
    expect(getCachedTownChoices()?.map(c => c.name)).toEqual(["Alfa", "Beta"]);
    act(() => root.unmount());
  });
  it("keeps the remembered list without error when the API fails", async () => {
    localStorage.setItem("km0_town_choices", JSON.stringify([entry("a", "Alfa")]));
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(() => Promise.reject(new TypeError("offline")));
    const root = mount();
    await vi.waitFor(async () => { await tick(); expect(fetchMock).toHaveBeenCalled(); });
    await tick();
    expect(history.at(-1)).toMatchObject({ error: null, loading: false });
    expect(history.at(-1)?.choices).toHaveLength(1);
    act(() => root.unmount());
  });
  it("reports the error when the API fails and nothing is remembered", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() => Promise.reject(new TypeError("offline")));
    const root = mount();
    await vi.waitFor(async () => { await tick(); expect(history.at(-1)?.error).toEqual(expect.any(String)); });
    act(() => root.unmount());
  });
  it.each(["not json", JSON.stringify({ wrong: true }), JSON.stringify([{ id: 1 }])])("ignores stored garbage %s", raw => {
    localStorage.setItem("km0_town_choices", raw);
    expect(getCachedTownChoices()).toBeNull();
  });
  it("ignores blocked storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(getCachedTownChoices()).toBeNull();
  });
  it("remembers a fresh valid response", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() => ok([entry("b", "Beta")]));
    const root = mount();
    await vi.waitFor(async () => { await tick(); expect(history.at(-1)?.choices).toHaveLength(1); });
    expect(getCachedTownChoices()?.[0].name).toBe("Beta");
    act(() => root.unmount());
  });
});
