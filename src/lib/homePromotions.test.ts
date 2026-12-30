import { describe, expect, it } from "vitest";
import { selectHomePromotions } from "@/lib/homePromotions";
import type { ShopPromotion } from "@/types/comercAdherit";

const offer = (shopId: string, id: string): ShopPromotion => ({
  id, shopId, shopName: shopId, type: "gift", etiqueta: "Gift",
  titol: { ca: id, es: id }, detall: { ca: id, es: id },
});
const catalogue = [offer("a", "a1"), offer("a", "a2"), offer("a", "a3"), offer("b", "b1"), offer("c", "c1")];

describe("home promotion selection", () => {
  it("shows two offers from distinct merchants even when the first merchant has many", () => {
    for (let seed = 0; seed < 20; seed++) {
      const rows = selectHomePromotions(catalogue, seed);
      expect(rows).toHaveLength(2);
      expect(new Set(rows.map(row => row.shopId)).size).toBe(2);
    }
  });
  it("shows only one offer if only one merchant has offers", () => {
    expect(selectHomePromotions(catalogue.slice(0, 3), 12)).toHaveLength(1);
  });
  it("keeps an empty catalogue empty", () => {
    expect(selectHomePromotions([], 12)).toEqual([]);
  });
  it("keeps the same selection for the same visit even if the API reorders the data", () => {
    expect(selectHomePromotions([...catalogue].reverse(), 12)).toEqual(selectHomePromotions(catalogue, 12));
  });
  it("varies merchants and offers across visit seeds", () => {
    const selections = Array.from({ length: 50 }, (_, seed) => selectHomePromotions(catalogue, seed));
    expect(new Set(selections.flat().map(row => row.shopId)).size).toBe(3);
    expect(new Set(selections.flat().filter(row => row.shopId === "a").map(row => row.id)).size).toBe(3);
  });
  it("does not change the full catalogue used by See all", () => {
    const original = structuredClone(catalogue);
    selectHomePromotions(catalogue, 12);
    expect(catalogue).toEqual(original);
  });
});