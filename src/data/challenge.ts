import type { ChallengeStepId } from "@/types/challenge";

/** Example challenge of a real town; production supplies steps, points and stock. */
export const CHALLENGE_STEPS: { id: ChallengeStepId; points: number }[] = [
  { id: "register", points: 50 },
  { id: "friend", points: 50 },
  { id: "business", points: 50 },
  { id: "shops", points: 300 },
  { id: "survey", points: 200 },
];
export const CHALLENGE_SHIRTS = { total: 25, left: 25 } as const;
