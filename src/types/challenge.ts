/** Town challenge: five steps, points per step and a limited T-shirt promotion. */
export type ChallengeStepId = "register" | "friend" | "business" | "shops" | "survey";
/** `invited` only applies to the friend step: shared, waiting for the friend to sign up. */
export type ChallengeStepStatus = "pending" | "invited" | "done";

export interface ChallengeStep {
  id: ChallengeStepId;
  order: number;
  points: number;
  status: ChallengeStepStatus;
  /** Needs an account first. */
  locked: boolean;
}

export interface Challenge {
  steps: ChallengeStep[];
  doneCount: number;
  total: number;
  maxPoints: number;
  shirtsTotal: number;
  shirtsLeft: number;
}

/** Preview-only overrides read from `?state=` and `?variant=`. */
export type ChallengePreviewState = "default" | "guest" | "loading" | "error" | "all-done" | "friend-pending" | "friend-registered" | "shirts-out";
export type ChallengeVariant = "a" | "b";
