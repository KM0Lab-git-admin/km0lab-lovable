import { useSearchParams } from "react-router-dom";
import { INVITE_REWARDS } from "@/data/inviteConfig";
import { resolveMockFriendLimit } from "@/services/mock/invitations";

/** Points per rewarded friend and this user's rewarded-friend limit (API-owned in production). */
export function useInviteRewards(): { person: number; friendLimit: number } {
  const [params] = useSearchParams();
  return { person: INVITE_REWARDS.person, friendLimit: resolveMockFriendLimit(params) };
}
