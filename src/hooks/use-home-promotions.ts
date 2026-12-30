import { useMemo, useState } from "react";
import { useShopPromotions } from "@/hooks/use-shop-promotions";
import { selectHomePromotions } from "@/lib/homePromotions";

/** Picks up to two different merchants once per home visit, without altering the catalogue. */
export function useHomePromotions(): ReturnType<typeof useShopPromotions> {
  const catalogue = useShopPromotions();
  const [seed] = useState(() => Math.floor(Math.random() * 4294967296));
  const promotions = useMemo(
    () => selectHomePromotions(catalogue.promotions, seed),
    [catalogue.promotions, seed],
  );
  return { ...catalogue, promotions };
}