import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SurveyRecord } from "@/types/survey";
interface SurveyState {
  records: Record<string, SurveyRecord>;
  save: (userId: string, record: SurveyRecord) => void;
}
/** Account-scoped local prototype answers; replaced through the survey service in production. */
export const useSurveyStore = create<SurveyState>()(persist(set => ({
  records: {},
  save: (userId, record) => set(state => ({ records: { ...state.records, [userId]: state.records[userId] ?? record } })),
}), { name: "km0_challenge_survey" }));
