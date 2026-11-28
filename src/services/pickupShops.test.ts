import { describe, expect, it } from "vitest";
import { listPickupShops } from "@/services/pickupShops";
import type { Territory } from "@/types/territory";

const GROUPED_TERRITORY: Territory = {
  scopeId: "baix-montseny",
  scopeName: "Baix Montseny",
  homeTownId: "breda",
  towns: [
    { id: "breda", name: "Breda", postalCodes: ["17400"] },
    { id: "hostalric", name: "Hostalric", postalCodes: ["17450"] },
    { id: "riells-i-viabrea", name: "Riells i Viabrea", postalCodes: ["17404"] },
  ],
};

describe("pickup shop data", () => {
  it("limits a grouped scope to the home town and marks previous scans first through the hook partitions", async () => {
    const shops = await listPickupShops(GROUPED_TERRITORY, ["Forn de la Plaça"]);
    expect(shops.map(shop => shop.id)).toEqual(["forn-de-la-placa", "cafe-del-passeig", "ferreteria-breda"]);
    expect(shops.filter(shop => shop.hasScanned).map(shop => shop.id)).toEqual(["forn-de-la-placa"]);
    expect(shops.filter(shop => !shop.hasScanned).map(shop => shop.id)).toEqual(["cafe-del-passeig", "ferreteria-breda"]);
  });

  it("provides the requested empty preview", async () => {
    await expect(listPickupShops(GROUPED_TERRITORY, [], "empty")).resolves.toEqual([]);
  });

  it("provides the requested error preview", async () => {
    await expect(listPickupShops(GROUPED_TERRITORY, [], "error")).rejects.toThrow("PICKUP_SHOPS_ERROR");
  });
});
