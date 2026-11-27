import { MOCK_POINTS } from "@/data/mockPointsConfig";

export function usePointsConfig(): { signup: number; scan: number } {
  return { signup: MOCK_POINTS.signup, scan: MOCK_POINTS.scan };
}
