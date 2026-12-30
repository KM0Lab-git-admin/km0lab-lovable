/**
 * usePublicRewards — premios públicos activos desde la API de producción
 * (vía proxy `rewards-api`, solo lectura): los del código postal del
 * vecino o, en demo, los de demostración. React Query: cache 5 min.
 */
import { useQuery } from "@tanstack/react-query";
import { listPublicRewards, type ApiReward } from "@/services/rewardsApi";
import { useCatalogueSource } from "@/hooks/use-catalogue-source";

export function usePublicRewards(): {
  rewards: ApiReward[];
  loading: boolean;
  error: boolean;
  reload: () => void;
} {
  const source = useCatalogueSource();

  const query = useQuery({
    queryKey: ["public-rewards", source.postalCode, source.lang, source.demo],
    queryFn: () => listPublicRewards(source),
    staleTime: 5 * 60 * 1000,
  });

  return {
    rewards: query.data ?? [],
    loading: query.isLoading,
    error: query.isError,
    reload: () => { void query.refetch(); },
  };
}
