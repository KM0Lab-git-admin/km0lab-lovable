import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useShopDirectory, useShopOffers } from "@/hooks/use-shops";
import { findShop } from "@/services/shops";
import type { ComercDetall } from "@/types/comercAdherit";

export function useShop(id: string): { shop: ComercDetall | null; loading: boolean; error: string | null; reload: () => void } {
  const [params, setParams] = useSearchParams();
  const forced = params.get("state");
  const enabled = Boolean(id) && forced !== "loading" && forced !== "error";
  const directory = useShopDirectory(enabled);
  // The shop page stands without its offers: a failed offers read leaves the list empty.
  const offers = useShopOffers(enabled);
  const shop = useMemo(() => directory.data ? findShop(id, directory.data, offers.data ?? []) : null, [id, directory.data, offers.data]);
  return {
    shop: forced === "empty" ? null : shop,
    loading: forced !== "error" && (forced === "loading" || directory.loading),
    error: forced === "error" ? "FORCED_ERROR" : directory.error,
    reload: () => {
      if (forced) { const next = new URLSearchParams(params); next.delete("state"); setParams(next, { replace: true }); }
      else directory.reload();
    },
  };
}
