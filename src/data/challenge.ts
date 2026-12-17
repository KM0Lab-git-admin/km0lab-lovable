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

/** Five businesses of the real-town challenge, separate from demo progress. */
export const CHALLENGE_SHOPS = [
  { id: "challenge-forn", name: "Forn Can Riera", categorySlug: "alimentacio" },
  { id: "challenge-fruiteria", name: "Fruiteria Sol", categorySlug: "alimentacio" },
  { id: "challenge-cafe", name: "Cafè de la Plaça", categorySlug: "restauracio" },
  { id: "challenge-llibreria", name: "Llibreria Lletraferit", categorySlug: "cultura" },
  { id: "challenge-peixateria", name: "Peixateria del Port", categorySlug: "alimentacio" },
];
export const CHALLENGE_SHOPS_TARGET = 3;
export const CHALLENGE_SHOP_POINTS = 100;
