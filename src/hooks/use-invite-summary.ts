import { useMemo } from "react";
import { INVITATIONS_MOCK } from "@/data/invitationsMock";
import { useInviteRewards } from "@/hooks/use-invite-rewards";
import { summarizeInvitations } from "@/services/mock/invitations";
import type { InvitationsSummary } from "@/types/invitation";

export function useInviteSummary(): { summary: InvitationsSummary; loading: boolean; error: string | null; reload: () => void } {
  const { friendLimit } = useInviteRewards();
  const summary = useMemo(() => summarizeInvitations(INVITATIONS_MOCK, friendLimit), [friendLimit]);
  return { summary, loading: false, error: null, reload: () => {} };
}
