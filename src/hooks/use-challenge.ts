import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useInviteLink } from "@/hooks/use-invite-link";
import { useAuth } from "@/hooks/useAuth";
import { getCanonicalWebLink } from "@/lib/shareUrl";
import { getChallenge, scanChallengeShop, submitChallengeShops, markChallengeBusinessInvited, markChallengeFriendInvited, parseChallengeState, parseChallengeVariant } from "@/services/challenge";
import { useAppStore } from "@/stores/useAppStore";
import { useChallengeStore } from "@/stores/useChallengeStore";

/** `/demo-qr` keeps its `?demo=` preview modes by mapping them onto the route states. */
const DEMO_MODE_STATE: Record<string, string> = { guest: "guest", loading: "loading", error: "error", "all-scanned": "shops-3" };

/** Town challenge with loading/error/reload; `?state=` forces preview states and `?variant=` picks a|b. */
export function useChallenge(forcedAuthed?: boolean) {
  const [params, setParams] = useSearchParams();
  const state = parseChallengeState(params.get("state") ?? DEMO_MODE_STATE[params.get("demo") ?? ""] ?? null);
  const variant = parseChallengeVariant(params.get("variant"));
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const isAuthed = (forcedAuthed ?? !!user) && state !== "guest";
  const friendInvited = useChallengeStore(store => store.friendInvited);
  const businessInvited = useChallengeStore(store => store.businessInvited);
  const shopSuggestions = useChallengeStore(store => store.shopSuggestions);
  const scannedShops = useChallengeStore(store => store.scannedShops);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["challenge", userId, state, variant, isAuthed, friendInvited, businessInvited, shopSuggestions, scannedShops], queryFn: () => getChallenge(state, isAuthed, variant), retry: false });

  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: ["challenge"] }), client.invalidateQueries({ queryKey: ["mock-account"] })]);

  const reload = useCallback(() => {
    if (state === "error" || state === "loading") { const next = new URLSearchParams(params); next.delete("state"); if (next.get("demo") === state) next.delete("demo"); setParams(next, { replace: true }); }
    void query.refetch();
  }, [state, params, setParams, query]);

  return { data: query.data ?? null, loading: query.isLoading, error: query.isError, reload,
    submitShops: async (names: string[]) => { await submitChallengeShops(names); await client.invalidateQueries({ queryKey: ["challenge"] }); },
    scanShop: async (id: string) => { const result = await scanChallengeShop(id, state); await client.invalidateQueries({ queryKey: ["challenge"] }); return result; }, isAuthed, variant,
    markFriendInvited: async () => { await markChallengeFriendInvited(); await refresh(); },
    markBusinessInvited: async () => { await markChallengeBusinessInvited(); await refresh(); } };
}

/** Links shared from the challenge: the friend referral and the business sign-up. */
export function useChallengeLinks() {
  const { link: friendLink, code } = useInviteLink();
  const town = useAppStore(state => state.town);
  const lang = useAppStore(state => state.lang);
  const businessLink = typeof window === "undefined" ? null : getCanonicalWebLink("/business-signup", { ref: code, town, lang });
  return { friendLink, businessLink };
}
