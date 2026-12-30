import { useTerritory } from "@/hooks/use-territory";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useCatalogueSource } from "@/hooks/use-catalogue-source";
import { listShopOffers, listShops, type ShopDirectory, type ShopOffer } from "@/services/shops";
import type { CategoriaAdherit, ComercAdherit } from "@/types/comercAdherit";

const STALE_TIME = 5 * 60 * 1000;

interface Loaded<T> { data: T | null; loading: boolean; error: string | null; reload: () => void }

/** Shops of the current scope, shared by the list, the shop page, the offers and the pickup choice. */
export function useShopDirectory(enabled = true): Loaded<ShopDirectory> {
  const location = useTerritory();
  const source = useCatalogueSource();
  const query = useQuery({
    queryKey: ["shops", location.territory?.scopeId, location.territory?.homeTownId, source.postalCode, source.lang, source.demo],
    queryFn: () => listShops(location.territory, source),
    enabled: enabled && !location.loading && !location.error, staleTime: STALE_TIME,
  });
  return {
    data: query.data ?? null,
    loading: enabled && (location.loading || (!location.error && query.isLoading)),
    error: location.error ?? query.error?.message ?? null,
    reload: () => { if (location.error) location.reload(); else void query.refetch(); },
  };
}

/** Offers of the current scope, before they are crossed with their shops. */
export function useShopOffers(enabled = true): Loaded<ShopOffer[]> {
  const location = useTerritory();
  const source = useCatalogueSource();
  const query = useQuery({
    queryKey: ["shop-offers", location.territory?.scopeId, location.territory?.homeTownId, source.postalCode, source.lang, source.demo],
    queryFn: () => listShopOffers(location.territory, source),
    enabled: enabled && !location.loading && !location.error, staleTime: STALE_TIME,
  });
  return {
    data: query.data ?? null,
    loading: enabled && (location.loading || (!location.error && query.isLoading)),
    error: location.error ?? query.error?.message ?? null,
    reload: () => { if (location.error) location.reload(); else void query.refetch(); },
  };
}

export function useShops(): { shops: ComercAdherit[]; categories: CategoriaAdherit[]; loading: boolean; error: string | null; reload: () => void } {
  const [params, setParams] = useSearchParams();
  const forced = params.get("state");
  const upcoming = params.get("variant") === "a";
  const directory = useShopDirectory(forced !== "loading" && forced !== "error" && !upcoming);
  return {
    shops: upcoming || forced === "empty" ? [] : directory.data?.shops ?? [],
    categories: directory.data?.categories ?? [],
    loading: !upcoming && forced !== "error" && (forced === "loading" || directory.loading),
    error: upcoming ? null : forced === "error" ? "FORCED_ERROR" : directory.error,
    reload: () => {
      if (forced) { const next = new URLSearchParams(params); next.delete("state"); setParams(next, { replace: true }); }
      else directory.reload();
    },
  };
}
