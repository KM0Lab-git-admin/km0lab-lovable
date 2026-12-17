import { z } from "zod";
import { loadMockAccount } from "@/services/mock/account";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import { useSurveyStore } from "@/stores/useSurveyStore";
import type { SurveyAnswers, SurveyPreviewState, SurveyStatus } from "@/types/survey";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const schema = z.object({
  rating: z.enum(["1", "2", "3", "4", "5"]),
  use: z.enum(["yes", "maybe", "no"]),
  frequency: z.enum(["daily", "weekly", "monthly", "rarely"]),
  reward: z.enum(["discounts", "products", "gift", "events", "none"]),
  role: z.enum(["neighbour", "shop", "council", "association", "other"]),
  comment: z.string(), contactConsent: z.boolean(), phone: z.string(),
});
export const validSurveyAnswers = (answers: SurveyAnswers): boolean => schema.safeParse(answers).success;
export const parseSurveyState = (value: string | null): SurveyPreviewState =>
  value === "survey-loading" || value === "survey-error" || value === "survey-sent" ? value : "default";

export async function getSurvey(state: SurveyPreviewState, userId: string | null): Promise<SurveyStatus> {
  if (state === "survey-loading") return new Promise<SurveyStatus>(() => undefined);
  await delay(350);
  if (state === "survey-error") throw new Error("survey_unavailable");
  return { sent: !!userId && (state === "survey-sent" || !!useSurveyStore.getState().records[userId]) };
}

/** Simulates one submission per account; answers and points never leave this device. */
export async function submitSurvey(answers: SurveyAnswers): Promise<SurveyStatus> {
  const parsed = schema.parse(answers);
  const userId = useAppStore.getState().session?.user.id;
  if (!userId) throw new Error("survey_account_required");
  await delay(350);
  await loadMockAccount(userId);
  // Read after latency: repeated or simultaneous submissions must preserve the first answers.
  if (useAppStore.getState().session?.user.id !== userId) throw new Error("survey_account_changed");
  if (useSurveyStore.getState().records[userId]) return { sent: true };
  const contactConsent = parsed.role !== "neighbour" && parsed.contactConsent;
  const normalized: SurveyAnswers = { ...answers, ...parsed, contactConsent, phone: contactConsent ? parsed.phone.trim() : "" };
  const account = useMockAccountStore.getState().accounts[userId];
  const transactionId = "challenge-survey";
  if (!account.transactions.some(tx => tx.id === transactionId)) useMockAccountStore.getState().putAccount(userId, { ...account, transactions: [
    { id: transactionId, type: "survey", conceptKey: "challenge.step.survey", date: new Date().toISOString(), points: 200 }, ...account.transactions,
  ] });
  useSurveyStore.getState().save(userId, { answers: normalized, submittedAt: new Date().toISOString() });
  return { sent: true };
}
