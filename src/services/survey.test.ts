import { beforeEach, describe, expect, it } from "vitest";
import { getSurvey, parseSurveyState, submitSurvey, validSurveyAnswers } from "@/services/survey";
import { getChallenge } from "@/services/challenge";
import { useSurveyStore } from "@/stores/useSurveyStore";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import type { SurveyAnswers } from "@/types/survey";
const answers: SurveyAnswers = { rating: "4", use: "yes", frequency: "weekly", reward: "products", role: "neighbour", comment: "", contactConsent: false, phone: "" };
const account = (id: string) => useAppStore.setState({ session: { user: { id, email: `${id}@example.test` }, createdAt: "2026-12-17" } });
describe("challenge survey", () => {
  beforeEach(() => { useSurveyStore.setState({ records: {} }); useMockAccountStore.setState({ accounts: {} }); account("survey-test"); });
  it.each(["rating", "use", "frequency", "reward", "role"] as const)("requires question %s", field => {
    expect(validSurveyAnswers(answers)).toBe(true);
    expect(validSurveyAnswers({ ...answers, [field]: "" })).toBe(false);
  });
  it("does not require comment, consent or phone", async () => {
    await submitSurvey({ ...answers, role: "shop" });
    expect(useSurveyStore.getState().records["survey-test"].answers).toEqual({ ...answers, role: "shop" });
  });
  it("saves only the first response and awards 200 once, including concurrent submissions", async () => {
    await Promise.all([submitSurvey(answers), submitSurvey({ ...answers, rating: "1" })]);
    await submitSurvey({ ...answers, comment: "Second response" });
    expect(useSurveyStore.getState().records["survey-test"].answers).toEqual(answers);
    expect(useMockAccountStore.getState().accounts["survey-test"].transactions.filter(tx => tx.id === "challenge-survey").map(tx => tx.points)).toEqual([200]);
    expect((await getChallenge("default", true)).steps.find(step => step.id === "survey")?.status).toBe("done");
    expect((await getSurvey("default", "survey-test")).sent).toBe(true);
  });
  it("clears contact permission and hidden phone for a neighbour", async () => {
    await submitSurvey({ ...answers, contactConsent: true, phone: "600000000" });
    expect(useSurveyStore.getState().records["survey-test"].answers.contactConsent).toBe(false);
    expect(useSurveyStore.getState().records["survey-test"].answers.phone).toBe("");
  });
  it("stores a phone only with explicit consent from a non-neighbour", async () => {
    await submitSurvey({ ...answers, role: "association", contactConsent: true, phone: " 600000000 " });
    expect(useSurveyStore.getState().records["survey-test"].answers.phone).toBe("600000000");
    account("other-test");
    await submitSurvey({ ...answers, role: "council", phone: "600000000", contactConsent: false });
    expect(useSurveyStore.getState().records["other-test"].answers.phone).toBe("");
  });
  it("keeps answers and completed status separate for each account", async () => {
    await submitSurvey(answers); account("other-test");
    expect((await getSurvey("default", "other-test")).sent).toBe(false);
    expect((await getChallenge("default", true)).steps.find(step => step.id === "survey")?.status).toBe("pending");
    await submitSurvey({ ...answers, rating: "2" });
    expect(useSurveyStore.getState().records["other-test"].answers.rating).toBe("2");
    expect(useSurveyStore.getState().records["survey-test"].answers.rating).toBe("4");
  });
  it("rejects invalid and guest submissions without saving answers", async () => {
    await expect(submitSurvey({ ...answers, rating: "" })).rejects.toThrow();
    useAppStore.setState({ session: null });
    await expect(submitSurvey(answers)).rejects.toThrow();
    expect(useSurveyStore.getState().records).toEqual({});
  });
  it("parses loading/error/sent previews; sent is visual and invents no answers", async () => {
    for (const value of ["survey-loading", "survey-error", "survey-sent"] as const) expect(parseSurveyState(value)).toBe(value);
    expect(parseSurveyState("other")).toBe("default");
    await expect(getSurvey("survey-error", "survey-test")).rejects.toThrow();
    expect((await getSurvey("survey-sent", "survey-test")).sent).toBe(true);
    expect(useSurveyStore.getState().records).toEqual({});
    expect((await getChallenge("survey-sent", true)).steps.find(step => step.id === "survey")?.status).toBe("done");
  });
});
