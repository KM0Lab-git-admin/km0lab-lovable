import { beforeEach, describe, expect, it, vi } from "vitest";
import { listPickupShops } from "@/services/pickupShops";
import { listPublicShops } from "@/services/shopsApi";
import { apiShop } from "@/test/shopFixtures";
import type { Territory } from "@/types/territory";

vi.mock("@/services/shopsApi", () => ({ listPublicShops: vi.fn(), listPublicPromotions: vi.fn(async () => []), listShopCategories: vi.fn(async () => []) }));

const GROUPED_TERRITORY: Territory = {
  scopeId: "baix-montseny",
  scopeName: "Baix Montseny",
  homeTownId: "breda",
  towns: [
    { id: "breda", name: "Breda", postalCodes: ["17400"] },
    { id: "hostalric", name: "Hostalric", postalCodes: ["17450"] },
  ],
};
const SOURCE = { postalCode: "17400", lang: "ca" as const, demo: false };

beforeEach(() => {
  vi.mocked(listPublicShops).mockReset().mockImplementation(async ({ postalCode }) => postalCode === "17400"
    ? [apiShop("forn", "Forn de la Plaça", "bakery"), apiShop("cafe", "Cafè del Passeig", "cafe")]
    : [apiShop("hostal", "Hostal Vell", "cafe")]);
});

describe("pickup shop data", () => {
  it("limits a grouped scope to the home town and marks previous scans", async () => {
    const shops = await listPickupShops(GROUPED_TERRITORY, ["Forn de la Plaça"], SOURCE);
    expect(shops.map(shop => shop.id)).toEqual(["forn", "cafe"]);
    expect(shops.filter(shop => shop.hasScanned).map(shop => shop.id)).toEqual(["forn"]);
  });

  it("provides the requested empty preview", async () => {
    await expect(listPickupShops(GROUPED_TERRITORY, [], SOURCE, "empty")).resolves.toEqual([]);
  });

  it("provides the requested error preview", async () => {
    await expect(listPickupShops(GROUPED_TERRITORY, [], SOURCE, "error")).rejects.toThrow("PICKUP_SHOPS_ERROR");
  });

  it("offers no pickup shop when the town has none", async () => {
    vi.mocked(listPublicShops).mockResolvedValue([]);
    await expect(listPickupShops(GROUPED_TERRITORY, [], SOURCE)).resolves.toEqual([]);
  });
});
