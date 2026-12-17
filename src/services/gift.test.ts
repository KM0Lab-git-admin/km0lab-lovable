import { beforeEach, describe, expect, it } from "vitest";
import { getGiftStatus, parseGiftState, submitGiftRequest, validGiftRequest } from "@/services/gift";
import { getChallenge } from "@/services/challenge";
import { getLegalDocument } from "@/services/legalDocuments";
import { useGiftStore } from "@/stores/useGiftStore";
import { useAppStore } from "@/stores/useAppStore";
import type { GiftContext, GiftRequest } from "@/types/gift";
const request: GiftRequest = { name: "Test neighbour", address: "Test address", size: "M", phone: "" };
const context: GiftContext = { previewState: "default", completed: true, shirtsLeft: 25 };
describe("challenge T-shirt request", () => {
  beforeEach(() => { useGiftStore.setState({ requests: {} }); useAppStore.setState({ session: { user: { id: "gift-test", email: "test@example.test" }, createdAt: "2026-12-17" } }); });
  it.each(["name", "address", "size"] as const)("requires %s", field => {
    expect(validGiftRequest(request)).toBe(true);
    expect(validGiftRequest({ ...request, [field]: "" })).toBe(false);
  });
  it("rejects whitespace-only name and address and accepts the four sizes without phone", () => {
    expect(validGiftRequest({ ...request, name: " " })).toBe(false);
    expect(validGiftRequest({ ...request, address: " " })).toBe(false);
    for (const size of ["S", "M", "L", "XL"] as const) expect(validGiftRequest({ ...request, size })).toBe(true);
  });
  it("offers the claim only after five steps in the normal state", async () => {
    expect((await getGiftStatus(context)).canClaim).toBe(true);
    expect((await getGiftStatus({ ...context, completed: false })).canClaim).toBe(false);
    await expect(submitGiftRequest(request, { ...context, completed: false })).rejects.toThrow();
    expect((await getChallenge("all-done", true)).doneCount).toBe(5);
  });
  it("saves the request once per account and preserves it after stock runs out", async () => {
    await submitGiftRequest(request, context);
    await submitGiftRequest({ ...request, size: "XL" }, context);
    expect(useGiftStore.getState().requests["gift-test"]).toEqual(request);
    expect((await getGiftStatus(context)).status).toBe("sent");
    expect((await getGiftStatus({ ...context, shirtsLeft: 0 })).status).toBe("sent");
    useAppStore.setState({ session: { user: { id: "other", email: "other@example.test" }, createdAt: "2026-12-17" } });
    expect((await getGiftStatus(context)).status).toBe("form");
  });
  it("forces form/sent/error/soldout and keeps stock notices coherent", async () => {
    for (const state of ["gift-form", "gift-sent", "gift-error", "gift-soldout"] as const) {
      expect(parseGiftState(state)).toBe(state);
      const result = await getGiftStatus({ ...context, previewState: state });
      expect(result.status).toBe(state === "gift-form" ? "form" : state === "gift-sent" ? "sent" : state === "gift-error" ? "error" : "soldout");
    }
    expect((await getChallenge("gift-soldout", true)).shirtsLeft).toBe(0);
    await expect(submitGiftRequest(request, { ...context, previewState: "gift-soldout" })).rejects.toThrow();
    expect(useGiftStore.getState().requests).toEqual({});
  });
  it("keeps all ten legal clauses and placeholders in all three languages", async () => {
    for (const lang of ["ca", "es", "en"] as const) {
      const rules = await getLegalDocument("challenge-rules", lang);
      expect(rules.sections[0].blocks).toHaveLength(10);
      const text = JSON.stringify(rules);
      for (const placeholder of ["[adreça]", "[data inici]", "[data fi]", "info@km0lab.com", "Albert Malleu Poch"]) expect(text).toContain(placeholder);
    }
  });
  it("counts down the T-shirts left with every request and never below zero", async () => {
    expect((await getChallenge("default", true)).shirtsLeft).toBe(25);
    await submitGiftRequest(request, context);
    expect((await getChallenge("default", true)).shirtsLeft).toBe(24);
    useAppStore.setState({ session: { user: { id: "gift-other", email: "other@example.test" }, createdAt: "2026-12-17" } });
    await submitGiftRequest(request, context);
    expect((await getChallenge("default", true)).shirtsLeft).toBe(23);
    useGiftStore.setState({ requests: Object.fromEntries(Array.from({ length: 30 }, (_, index) => [`u${index}`, request])) });
    expect((await getChallenge("default", true)).shirtsLeft).toBe(0);
  });
  it("counts the example request of the forced sent preview", async () => {
    expect((await getChallenge("gift-sent", true)).shirtsLeft).toBe(24);
  });
});
