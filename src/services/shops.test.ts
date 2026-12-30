import { beforeEach, describe, expect, it, vi } from "vitest";
import { findShop, joinShopPromotions, listShopOffers, listShops } from "@/services/shops";
import { listPublicPromotions, listPublicShops, listShopCategories } from "@/services/shopsApi";
import { BUSINESS_API_HOST } from "@/lib/businessApi";
import { API_CATEGORIES, apiPromotion, apiShop } from "@/test/shopFixtures";
import type { Territory } from "@/types/territory";

vi.mock("@/services/shopsApi", () => ({ listPublicShops: vi.fn(), listPublicPromotions: vi.fn(), listShopCategories: vi.fn() }));

const GROUPED: Territory = { scopeId: "baix-montseny", scopeName: "Baix Montseny", homeTownId: "breda", towns: [
  { id: "breda", name: "Breda", postalCodes: ["17400"] }, { id: "hostalric", name: "Hostalric", postalCodes: ["17450"] },
] };
const SINGLE: Territory = { scopeId: "town-malgrat", scopeName: "Malgrat de Mar", homeTownId: "malgrat", towns: [{ id: "malgrat", name: "Malgrat de Mar", postalCodes: ["08380"] }] };
const REAL = { postalCode: "08380", lang: "ca" as const, demo: false };
const DEMO = { postalCode: "00000", lang: "ca" as const, demo: true };

beforeEach(() => {
  vi.mocked(listPublicShops).mockReset().mockResolvedValue([]);
  vi.mocked(listPublicPromotions).mockReset().mockResolvedValue([]);
  vi.mocked(listShopCategories).mockReset().mockResolvedValue(API_CATEGORIES);
});

describe("shops from the public API", () => {
  it("the demo reads postal code 00000 with demo=true, once, whatever town was chosen", async () => {
    vi.mocked(listPublicShops).mockResolvedValue([apiShop("a", "Forn Can Riera", "bakery"), apiShop("b", "Cafè de la Plaça", "cafe")]);
    const { shops, categories } = await listShops(GROUPED, DEMO);
    expect(vi.mocked(listPublicShops).mock.calls).toEqual([[{ postalCode: "00000", lang: "ca", demo: true }]]);
    expect(shops.map(shop => shop.nom)).toEqual(["Forn Can Riera", "Cafè de la Plaça"]);
    expect(shops.every(shop => shop.townId === "breda")).toBe(true);
    expect(categories).toEqual([
      { slug: "bakery", nom: { ca: "Fleca", es: "Panadería" }, count: 1, emoji: "🥖" },
      { slug: "cafe", nom: { ca: "Cafeteria", es: "Cafetería" }, count: 1, emoji: "☕" },
    ]);
  });

  it("a real town reads its own postal code without demo, and each town of a grouped scope", async () => {
    await listShops(SINGLE, REAL);
    expect(vi.mocked(listPublicShops).mock.calls).toEqual([[{ postalCode: "08380", lang: "ca" }]]);
    vi.mocked(listPublicShops).mockClear().mockImplementation(async ({ postalCode }) => [apiShop(`shop-${postalCode}`, `Shop ${postalCode}`, "bakery"), apiShop("shared", "Shared", "cafe")]);
    const { shops } = await listShops(GROUPED, { ...REAL, postalCode: "17400" });
    expect(vi.mocked(listPublicShops).mock.calls.map(([params]) => params.postalCode)).toEqual(["17400", "17450"]);
    expect(shops.map(shop => [shop.id, shop.townId])).toEqual([["shop-17400", "breda"], ["shared", "breda"], ["shop-17450", "hostalric"]]);
  });

  it("never fills an empty answer with examples, and lets failures surface", async () => {
    await expect(listShops(SINGLE, REAL)).resolves.toEqual({ shops: [], categories: [], details: [] });
    await expect(listShopOffers(SINGLE, REAL)).resolves.toEqual([]);
    vi.mocked(listPublicShops).mockRejectedValue(new Error("API 500"));
    await expect(listShops(SINGLE, REAL)).rejects.toThrow("API 500");
  });

  it("keeps the API's own texts and completes relative images with the API host", async () => {
    vi.mocked(listPublicShops).mockResolvedValue([apiShop("a", "Forn Can Riera", "bakery", { hero_url: "/api/v1/shops/a/media/hero", website: "https://forn.example" })]);
    const { shops, details } = await listShops(SINGLE, REAL);
    expect(shops[0]).toMatchObject({ nom: "Forn Can Riera", adreca: "Carrer Major, 1", punts: 100, imatge: `${BUSINESS_API_HOST}/api/v1/shops/a/media/logo`, distanciaM: null });
    expect(shops[0]?.townId).toBeUndefined();
    expect(details[0]).toMatchObject({ imatge: `${BUSINESS_API_HOST}/api/v1/shops/a/media/hero`, descripcio: { ca: "Forn Can Riera ca", es: "Forn Can Riera es" }, web: "forn.example", telefon: "937 000 001", obertAra: null, horariAvui: null });
  });

  it("shows a category by its API key when category names cannot be read", async () => {
    vi.mocked(listShopCategories).mockRejectedValue(new Error("down"));
    vi.mocked(listPublicShops).mockResolvedValue([apiShop("a", "Forn", "bakery")]);
    expect((await listShops(SINGLE, REAL)).shops[0]?.categoriaNom).toEqual({ ca: "bakery", es: "bakery" });
  });

  it("offers take their type from the API and their shop name and image from the shop list", async () => {
    vi.mocked(listPublicShops).mockResolvedValue([apiShop("a", "Forn Can Riera", "bakery")]);
    vi.mocked(listPublicPromotions).mockResolvedValue([apiPromotion("p1", "a", "special_price"), apiPromotion("p2", "a", "gift"), apiPromotion("p3", "unknown-shop", "discount")]);
    const directory = await listShops(SINGLE, DEMO);
    const offers = await listShopOffers(SINGLE, DEMO);
    expect(vi.mocked(listPublicPromotions).mock.calls).toEqual([[{ postalCode: "00000", lang: "ca", demo: true }]]);
    const promotions = joinShopPromotions(offers, directory);
    expect(promotions.map(promotion => [promotion.id, promotion.type, promotion.shopName, promotion.shopImage])).toEqual([
      ["p1", "special_price", "Forn Can Riera", `${BUSINESS_API_HOST}/api/v1/shops/a/media/logo`],
      ["p2", "gift", "Forn Can Riera", `${BUSINESS_API_HOST}/api/v1/shops/a/media/logo`],
    ]);
    expect(promotions[0]?.titol).toEqual({ ca: "title p1", es: "título p1" });
    expect(findShop("a", directory, offers)?.promocions.map(offer => offer.id)).toEqual(["p1", "p2"]);
    expect(findShop("missing", directory, offers)).toBeNull();
  });

  it("keeps the promotion image when the API provides one and otherwise leaves the shop fallback", async () => {
    vi.mocked(listPublicShops).mockResolvedValue([apiShop("a", "Forn Can Riera", "bakery")]);
    vi.mocked(listPublicPromotions).mockResolvedValue([
      apiPromotion("p1", "a", "gift", { has_image: true, image_url: "/api/v1/promotions/p1/media?v=2" }),
      apiPromotion("p2", "a", "discount", { has_image: false, image_url: "/api/v1/promotions/p2/media?v=2" }),
    ]);
    const directory = await listShops(SINGLE, DEMO);
    const offers = await listShopOffers(SINGLE, DEMO);
    const promotions = joinShopPromotions(offers, directory);
    expect(promotions.map(promotion => promotion.offerImage)).toEqual([
      `${BUSINESS_API_HOST}/api/v1/promotions/p1/media?v=2`,
      undefined,
    ]);
    expect(promotions.map(promotion => promotion.shopImage)).toEqual([
      `${BUSINESS_API_HOST}/api/v1/shops/a/media/logo`,
      `${BUSINESS_API_HOST}/api/v1/shops/a/media/logo`,
    ]);
  });

  it("does not use a shop logo when the API marks it as unavailable", async () => {
    vi.mocked(listPublicShops).mockResolvedValue([apiShop("a", "Forn Can Riera", "bakery", { has_logo: false })]);
    const { shops, details } = await listShops(SINGLE, REAL);
    expect(shops[0]?.imatge).toBeUndefined();
    expect(details[0]?.imatge).toBeUndefined();
  });
});
