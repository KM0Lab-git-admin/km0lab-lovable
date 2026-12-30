import type { ShopPromotion } from "@/types/comercAdherit";

/** A stable seed keeps the home selection unchanged across reads and translations. */
export function selectHomePromotions(promotions: readonly ShopPromotion[], seed: number): ShopPromotion[] {
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const groups = new Map<string, ShopPromotion[]>();
  for (const promotion of promotions) {
    const group = groups.get(promotion.shopId) ?? [];
    group.push(promotion);
    groups.set(promotion.shopId, group);
  }
  // Canonical ordering prevents a reordered API response from changing the selection.
  const shopIds = [...groups.keys()].sort();
  for (let index = shopIds.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [shopIds[index], shopIds[target]] = [shopIds[target], shopIds[index]];
  }
  return shopIds.slice(0, 2).map(shopId => {
    const offers = [...(groups.get(shopId) ?? [])].sort((a, b) => a.id.localeCompare(b.id));
    return offers[Math.floor(random() * offers.length)];
  });
}