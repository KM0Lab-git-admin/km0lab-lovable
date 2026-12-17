import { useSurveyStore } from "@/stores/useSurveyStore";
import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useInviteLink } from "@/hooks/use-invite-link";
import { useAuth } from "@/hooks/useAuth";
import { getCanonicalWebLink } from "@/lib/shareUrl";
import { getChallenge, scanChallengeShop, submitChallengeShops, markChallengeBusinessInvited, markChallengeFriendInvited, parseChallengeState, parseChallengeVariant } from "@/services/challenge";
import { useAppStore } from "@/stores/useAppStore";
import { useGiftStore } from "@/stores/useGiftStore";
import { useChallengeStore } from "@/stores/useChallengeStore";

/** Town challenge with loading/error/reload; `?state=` forces preview states and `?variant=` picks a|b. */
export function useChallenge(forcedAuthed?: boolean) {
  const [params, setParams] = useSearchParams();
  const state = parseChallengeState(params.get("state"));
  const variant = parseChallengeVariant(params.get("variant"));
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const isAuthed = (forcedAuthed ?? !!user) && state !== "guest";
  const friendInvited = useChallengeStore(store => store.friendInvited);
  const businessInvited = useChallengeStore(store => store.businessInvited);
  const shopSuggestions = useChallengeStore(store => store.shopSuggestions);
  const scannedShops = useChallengeStore(store => store.scannedShops);
  const surveyRecord = useSurveyStore(store => userId ? store.records[userId] : undefined);
  const giftRequests = useGiftStore(store => Object.keys(store.requests).length);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["challenge", userId, state, variant, isAuthed, friendInvited, businessInvited, shopSuggestions, scannedShops, surveyRecord, giftRequests], queryFn: () => getChallenge(state, isAuthed, variant), retry: false });

  const reload = useCallback(() => {
    if (state === "error" || state === "loading") { const next = new URLSearchParams(params); next.delete("state"); setParams(next, { replace: true }); }
    void query.refetch();
  }, [state, params, setParams, query]);

  return { data: query.data ?? null, loading: query.isLoading, error: query.isError, reload,
    submitShops: async (names: string[]) => { await submitChallengeShops(names); await client.invalidateQueries({ queryKey: ["challenge"] }); },
    scanShop: async (id: string) => { const result = await scanChallengeShop(id, state); await client.invalidateQueries({ queryKey: ["challenge"] }); return result; }, isAuthed, variant, markFriendInvited: markChallengeFriendInvited, markBusinessInvited: markChallengeBusinessInvited };
}

/** Links shared from the challenge: the friend referral and the business sign-up. */
export function useChallengeLinks() {
  const { link: friendLink, code } = useInviteLink();
  const town = useAppStore(state => state.town);
  const lang = useAppStore(state => state.lang);
  const businessLink = typeof window === "undefined" ? null : getCanonicalWebLink("/business-signup", { ref: code, town, lang });
  return { friendLink, businessLink };
}
