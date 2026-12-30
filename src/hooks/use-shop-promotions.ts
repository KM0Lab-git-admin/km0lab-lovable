import { useMemo } from "react";
import { useShopDirectory, useShopOffers } from "@/hooks/use-shops";
import { joinShopPromotions } from "@/services/shops";
import type { ShopPromotion } from "@/types/comercAdherit";

export function useShopPromotions(): { promotions: ShopPromotion[]; loading: boolean; error: string | null; reload: () => void } {
  const directory = useShopDirectory();
  const offers = useShopOffers();
  const promotions = useMemo(() => directory.data && offers.data ? joinShopPromotions(offers.data, directory.data) : [], [directory.data, offers.data]);
  return {
    promotions,
    loading: directory.loading || offers.loading,
    error: directory.error ?? offers.error,
    reload: () => { if (directory.error) directory.reload(); if (offers.error || !directory.error) offers.reload(); },
  };
}
