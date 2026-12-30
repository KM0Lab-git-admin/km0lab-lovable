import { listShops, type ShopSource } from "@/services/shops";
import type { PickupShopOption } from "@/types/redemption";
import type { Territory } from "@/types/territory";

export type PickupShopsPreview = "empty" | "error";

/** Shops in the home town, marked with the neighbour's previous scans. */
export async function listPickupShops(
  territory: Territory,
  scannedShopNames: string[],
  source: ShopSource,
  preview?: PickupShopsPreview,
): Promise<PickupShopOption[]> {
  if (preview === "error") throw new Error("PICKUP_SHOPS_ERROR");
  if (preview === "empty") return [];
  const { shops } = await listShops(territory, source);

  const homeShops = territory.towns.length > 1
    ? shops.filter(shop => shop.townId === territory.homeTownId)
    : shops;
  const scannedNames = new Set(scannedShopNames.map(name => name.trim().toLocaleLowerCase()));

  return homeShops.map(shop => ({
    id: shop.id,
    name: shop.nom,
    address: shop.adreca,
    imageUrl: shop.imatge,
    imageBackground: shop.bg,
    hasScanned: scannedNames.has(shop.nom.trim().toLocaleLowerCase()),
  }));
}
