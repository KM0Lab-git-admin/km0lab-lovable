import type { DemoQrShop } from "@/types/demoQr";
/** Four-step route with points per step. */
export type ChallengeStepId = "register" | "shops" | "friend" | "business";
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
  shops: DemoQrShop[];
  shopsScanned: number;
  shopsTarget: number;
  shopsSubmitted: boolean;
  steps: ChallengeStep[];
  doneCount: number;
  total: number;
  maxPoints: number;
  /** Points already earned along the route, partial shop scans included. */
  earnedPoints: number;
}

/** Preview-only overrides read from `?state=` and `?variant=`. */
export type ChallengePreviewState = "shops-0" | "shops-1" | "shops-3" | "empty" | "default" | "guest" | "loading" | "error" | "all-done" | "friend-pending" | "friend-registered";
export type ChallengeVariant = "a" | "b";
