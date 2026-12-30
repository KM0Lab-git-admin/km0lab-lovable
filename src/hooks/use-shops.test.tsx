import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useShops } from "@/hooks/use-shops";
import { useShop } from "@/hooks/use-shop";
import { useShopPromotions } from "@/hooks/use-shop-promotions";
import type { ComercAdherit, ComercDetall } from "@/types/comercAdherit";

import { listPublicPromotions, listPublicShops } from "@/services/shopsApi";
import { useAppStore } from "@/stores/useAppStore";
import { API_CATEGORIES, apiPromotion, apiShop } from "@/test/shopFixtures";

vi.mock("@/services/townsApi", () => ({ getCachedTownArtUrl: () => null, getTownArtUrl: vi.fn(async () => null) }));
vi.mock("@/services/shopsApi", () => ({ listPublicShops: vi.fn(), listPublicPromotions: vi.fn(), listShopCategories: vi.fn(async () => API_CATEGORIES) }));

beforeEach(() => {
  useAppStore.setState({ isShowcase: false, postalCode: "08380", town: "Malgrat de Mar" });
  vi.mocked(listPublicShops).mockReset().mockResolvedValue([apiShop("forn", "Forn Can Riera", "bakery"), apiShop("cafe", "Cafè de la Plaça", "cafe"), apiShop("forn-2", "Forn Nou", "bakery")]);
  vi.mocked(listPublicPromotions).mockReset().mockResolvedValue([apiPromotion("p1", "forn", "special_price"), apiPromotion("p2", "cafe", "gift")]);
});

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const mounts: { root: Root; container: HTMLDivElement; client: QueryClient }[] = [];
afterEach(() => {
  for (const { root, container, client } of mounts.splice(0)) { act(() => root.unmount()); client.clear(); container.remove(); }
});

function renderHook<T>(hook: () => T, path = "/merchants") {
  let current: T | undefined;
  function Probe() { current = hook(); return null; }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  function Wrapper({ children }: { children: ReactNode }) { return <QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}>{children}</MemoryRouter></QueryClientProvider>; }
  const container = document.createElement("div"); document.body.append(container);
  const root = createRoot(container); mounts.push({ root, container, client });
  act(() => root.render(<Wrapper><Probe /></Wrapper>));
  return { get current(): T { if (current === undefined) throw new Error("Hook has not rendered"); return current; } };
}

async function waitFor(assertion: () => void) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try { assertion(); return; } catch (error) { if (attempt === 49) throw error; await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); }); }
  }
}

describe("merchant data seams", () => {
  it("lists the API's shops with actual category counts and reload", async () => {
    const result = renderHook(useShops);
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.shops).toHaveLength(3));
    expect(result.current.categories.find(category => category.slug === "bakery")?.count).toBe(2);
    expect(result.current.error).toBeNull();
    expect(vi.mocked(listPublicShops)).toHaveBeenCalledWith({ postalCode: "08380", lang: "ca" });
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.loading).toBe(false));
  });
  it("reads the demonstration catalogue in the demo", async () => {
    useAppStore.setState({ isShowcase: true });
    const result = renderHook(useShops);
    await waitFor(() => expect(result.current.shops).toHaveLength(3));
    expect(vi.mocked(listPublicShops)).toHaveBeenCalledWith({ postalCode: "00000", lang: "ca", demo: true });
  });
  it("an empty API answer stays empty and a failure becomes an error with reload", async () => {
    vi.mocked(listPublicShops).mockResolvedValue([]);
    const empty = renderHook(useShops);
    await waitFor(() => expect(empty.current.loading).toBe(false));
    expect(empty.current.shops).toEqual([]);
    expect(empty.current.error).toBeNull();
    vi.mocked(listPublicShops).mockRejectedValue(new Error("API 500"));
    const failed = renderHook(useShops);
    await waitFor(() => expect(failed.current.error).toBe("API 500"));
    expect(failed.current.shops).toEqual([]);
    vi.mocked(listPublicShops).mockResolvedValue([apiShop("forn", "Forn Can Riera", "bakery")]);
    act(() => failed.current.reload());
    await waitFor(() => expect(failed.current.shops).toHaveLength(1));
    expect(failed.current.error).toBeNull();
  });
  it("recovers forced list errors through reload", async () => {
    const result = renderHook(useShops, "/merchants?state=error");
    expect(result.current.error).toBe("FORCED_ERROR");
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.shops).toHaveLength(3));
    expect(result.current.error).toBeNull();
  });
  it("shows no shops in variant A without waiting for a list", () => {
    const result = renderHook(useShops, "/merchants?variant=a");
    expect(result.current.shops).toEqual([]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });
  it("supports empty and forced loading list previews", () => {
    const empty = renderHook(useShops, "/merchants?state=empty");
    const loading = renderHook(useShops, "/merchants?state=loading");
    expect(empty.current.shops).toEqual([]);
    expect(loading.current.loading).toBe(true);
  });
  it("loads a shop with its own offers", async () => {
    const result = renderHook(() => useShop("forn"));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.shop?.promocions.map(offer => offer.id)).toEqual(["p1"]));
    expect(result.current.shop).toMatchObject({ nom: "Forn Can Riera", visitat: false, punts: 100 });
  });
  it("returns null for a missing shop", async () => {
    const result = renderHook(() => useShop("missing"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.shop).toBeNull();
    expect(result.current.error).toBeNull();
  });
  it("recovers forced detail errors through reload", async () => {
    const result = renderHook(() => useShop("forn"), "/merchants/forn?state=error");
    expect(result.current.error).toBe("FORCED_ERROR");
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.shop?.nom).toBe("Forn Can Riera"));
    expect(result.current.error).toBeNull();
  });
  it("shares the API's offers crossed with their shops", async () => {
    const result = renderHook(useShopPromotions);
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.promotions.map(promo => `${promo.shopName}/${promo.id}/${promo.type}`)).toEqual(["Forn Can Riera/p1/special_price", "Cafè de la Plaça/p2/gift"]));
    expect(result.current.promotions.every(promo => Boolean(promo.shopImage))).toBe(true);
    expect(result.current.error).toBeNull();
  });
  it("reports failed offers as an error instead of showing examples", async () => {
    vi.mocked(listPublicPromotions).mockRejectedValue(new Error("API 502"));
    const result = renderHook(useShopPromotions);
    await waitFor(() => expect(result.current.error).toBe("API 502"));
    expect(result.current.promotions).toEqual([]);
  });
  it("accepts unknown distances in both merchant contracts", () => {
    const listDistance: ComercAdherit["distanciaM"] = null;
    const detailDistance: ComercDetall["distanciaM"] = null;
    expect([listDistance, detailDistance]).toEqual([null, null]);
  });
});
