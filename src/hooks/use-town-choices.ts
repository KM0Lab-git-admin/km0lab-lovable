import { useQuery } from "@tanstack/react-query";
import { listTownChoices } from "@/services/townsApi";
import type { TownChoice } from "@/types/territory";

export function useTownChoices(enabled = true): { choices: TownChoice[]; loading: boolean; error: string | null; reload: () => void } {
  const query = useQuery({ queryKey: ["town-choices"], queryFn: listTownChoices, enabled, retry: false, staleTime: 5 * 60_000 });
  return { choices: query.data ?? [], loading: query.isLoading && enabled, error: query.error?.message ?? null, reload: () => { void query.refetch(); } };
}
