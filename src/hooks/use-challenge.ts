import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useInviteLink } from "@/hooks/use-invite-link";
import { useAuth } from "@/hooks/useAuth";
import { getCanonicalWebLink } from "@/lib/shareUrl";
import { getChallenge, markChallengeBusinessInvited, markChallengeFriendInvited, parseChallengeState, parseChallengeVariant } from "@/services/challenge";
import { useAppStore } from "@/stores/useAppStore";
import { useChallengeStore } from "@/stores/useChallengeStore";
import type { Challenge } from "@/types/challenge";

/** Town challenge with loading/error/reload; `?state=` forces preview states and `?variant=` picks a|b. */
export function useChallenge(forcedAuthed?: boolean) {
  const [params, setParams] = useSearchParams();
  const state = parseChallengeState(params.get("state"));
  const variant = parseChallengeVariant(params.get("variant"));
  const { user } = useAuth();
  const isAuthed = (forcedAuthed ?? !!user) && state !== "guest";
  const friendInvited = useChallengeStore(store => store.friendInvited);
  const businessInvited = useChallengeStore(store => store.businessInvited);
  const [data, setData] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true); setError(false);
    getChallenge(state, isAuthed).then(result => { if (active) { setData(result); setLoading(false); } }, () => { if (active) { setError(true); setLoading(false); } });
    return () => { active = false; };
  }, [state, isAuthed, friendInvited, businessInvited, version]);

  const reload = useCallback(() => {
    if (state === "error" || state === "loading") { const next = new URLSearchParams(params); next.delete("state"); setParams(next, { replace: true }); }
    setVersion(value => value + 1);
  }, [state, params, setParams]);

  return { data, loading, error, reload, isAuthed, variant, markFriendInvited: markChallengeFriendInvited, markBusinessInvited: markChallengeBusinessInvited };
}

/** Links shared from the challenge: the friend referral and the business sign-up. */
export function useChallengeLinks() {
  const { link: friendLink, code } = useInviteLink();
  const town = useAppStore(state => state.town);
  const lang = useAppStore(state => state.lang);
  const businessLink = typeof window === "undefined" ? null : getCanonicalWebLink("/business-signup", { ref: code, town, lang });
  return { friendLink, businessLink };
}
