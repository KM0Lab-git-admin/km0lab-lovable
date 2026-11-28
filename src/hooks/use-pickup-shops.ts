import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useAccount } from "@/hooks/use-account";
import { useTerritory } from "@/hooks/use-territory";
import { listPickupShops, type PickupShopsPreview } from "@/services/pickupShops";
import type { PickupShopOption } from "@/types/redemption";
import type { Territory } from "@/types/territory";

interface PickupShopsResult {
  scannedShops: PickupShopOption[];
  otherShops: PickupShopOption[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function usePickupShops(): PickupShopsResult {
  const [params, setParams] = useSearchParams();
  const forced = params.get("pickup");
  const preview: PickupShopsPreview | undefined = forced === "empty" || forced === "error" ? forced : undefined;
  const account = useAccount();
  const location = useTerritory();
  const scannedShopNames = useMemo(() => account.transactions
    .filter(transaction => (transaction.type === "scan" || transaction.type === "first_scan") && transaction.place)
    .map(transaction => transaction.place as string), [account.transactions]);
  const territory = location.territory;
  const query = useQuery({
    queryKey: ["pickup-shops", territory?.scopeId, scannedShopNames, preview],
    queryFn: () => listPickupShops(territory as Territory, scannedShopNames, preview),
    enabled: !!territory && !location.loading && !location.error && !account.loading && !account.error && forced !== "loading",
  });
  const shops = query.data ?? [];

  return {
    scannedShops: shops.filter(shop => shop.hasScanned),
    otherShops: shops.filter(shop => !shop.hasScanned),
    loading: forced === "loading" || location.loading || account.loading || (!location.error && !account.error && query.isLoading),
    error: location.error ?? account.error ?? query.error?.message ?? null,
    reload: () => {
      if (forced) {
        const next = new URLSearchParams(params);
        next.delete("pickup");
        setParams(next, { replace: true });
      } else if (location.error) location.reload();
      else if (account.error) account.reload();
      else void query.refetch();
    },
  };
}
