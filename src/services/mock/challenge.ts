import { CHALLENGE_SHIRTS, CHALLENGE_STEPS } from "@/data/challenge";
import { useChallengeStore } from "@/stores/useChallengeStore";
import type { Challenge, ChallengePreviewState, ChallengeStepId, ChallengeStepStatus, ChallengeVariant } from "@/types/challenge";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const STATES: ChallengePreviewState[] = ["guest", "loading", "error", "all-done", "friend-pending", "friend-registered", "shirts-out"];

export const parseChallengeState = (value: string | null): ChallengePreviewState =>
  STATES.find(state => state === value) ?? "default";
export const parseChallengeVariant = (value: string | null): ChallengeVariant => value === "a" ? "a" : "b";

function stepStatus(id: ChallengeStepId, state: ChallengePreviewState, isAuthed: boolean): ChallengeStepStatus {
  if (!isAuthed) return "pending";
  if (id === "register" || state === "all-done") return "done";
  const { friendInvited, businessInvited } = useChallengeStore.getState();
  if (id === "friend") {
    // The friend step is only done once the friend signs up, never by sharing.
    if (state === "friend-registered") return "done";
    return state === "friend-pending" || friendInvited ? "invited" : "pending";
  }
  if (id === "business") return businessInvited ? "done" : "pending";
  return "pending";
}

/** Example challenge; `loading` never resolves and `error` rejects so each screen state can be reviewed. */
export async function getChallenge(state: ChallengePreviewState, isAuthed: boolean): Promise<Challenge> {
  if (state === "loading") return new Promise<Challenge>(() => undefined);
  await delay(350);
  if (state === "error") throw new Error("challenge_unavailable");
  const steps = CHALLENGE_STEPS.map((step, index) => ({ ...step, order: index + 1, status: stepStatus(step.id, state, isAuthed), locked: !isAuthed && step.id !== "register" }));
  return {
    steps,
    doneCount: steps.filter(step => step.status === "done").length,
    total: steps.length,
    maxPoints: steps.reduce((sum, step) => sum + step.points, 0),
    shirtsTotal: CHALLENGE_SHIRTS.total,
    shirtsLeft: state === "shirts-out" ? 0 : CHALLENGE_SHIRTS.left,
  };
}

export const markChallengeFriendInvited = (): void => useChallengeStore.getState().markFriendInvited();
/** Inviting a business counts once, when the neighbour comes back from sharing. */
export const markChallengeBusinessInvited = (): void => useChallengeStore.getState().markBusinessInvited();
