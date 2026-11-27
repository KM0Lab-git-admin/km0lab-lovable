import { useMemo, useState } from "react";
import { getReferralReferenceForUser } from "@/data/inviteConfig";
import { getCanonicalWebLink, getShareLink } from "@/lib/shareUrl";
import { useAppStore } from "@/stores/useAppStore";

interface InviteLinkResult {
  link: string | null;
  /** Inviter code: the same value sent as `ref` in the link (server-issued in production). */
  code: string | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/** Local friend-referral implementation; production supplies the same neutral contract. */
export function useInviteLink(): InviteLinkResult {
  const sessionUserId = useAppStore(state => state.session?.user.id);
  const town = useAppStore(state => state.town) ?? "Malgrat de Mar";
  const lang = useAppStore(state => state.lang);
  const [revision, setRevision] = useState(0);
  const result = useMemo(() => {
    try {
      if (typeof window === "undefined") return { link: null, code: null, error: null };
      const userId = sessionUserId ?? (sessionStorage.getItem("km0_preview_authed") === "1" ? "preview-user" : null);
      if (!userId) return { link: getShareLink("/home", { town, lang }), code: null, error: null };
      const code = getReferralReferenceForUser(userId);
      const link = getCanonicalWebLink("/home", { invite: "person", ref: code, town, lang });
      return { link, code, error: null };
    } catch (error: unknown) {
      return { link: null, code: null, error: error instanceof Error ? error.message : "INVITE_LINK_ERROR" };
    }
  }, [sessionUserId, town, lang, revision]);
  return { ...result, loading: false, reload: () => setRevision(value => value + 1) };
}
