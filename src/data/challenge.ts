import { MOCK_POINTS } from "@/data/mockPointsConfig";
import type { ChallengeStepId } from "@/types/challenge";

/** Example four-step route (450 points); production supplies steps and points. */
export const CHALLENGE_STEPS: { id: ChallengeStepId; points: number }[] = [
  { id: "register", points: MOCK_POINTS.signup },
  { id: "shops", points: 300 },
  { id: "friend", points: 50 },
  { id: "business", points: 50 },
];

/** Three test businesses, separate from the demo QR circuit progress. */
export const CHALLENGE_SHOPS = [
  { id: "challenge-forn", name: "Forn Can Riera", categorySlug: "alimentacio", categoryEmoji: "🥐" },
  { id: "challenge-fruiteria", name: "Fruiteria Sol", categorySlug: "alimentacio", categoryEmoji: "🥐" },
  { id: "challenge-cafe", name: "Cafè de la Plaça", categorySlug: "restauracio", categoryEmoji: "☕" },
];
export const CHALLENGE_SHOPS_TARGET = 3;
export const CHALLENGE_SHOP_POINTS = 100;
