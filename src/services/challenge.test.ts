import { beforeEach, describe, expect, it } from "vitest";
import { getChallenge, scanChallengeShop, submitChallengeShops, validChallengeShopNames, markChallengeBusinessInvited, markChallengeFriendInvited, parseChallengeState, parseChallengeVariant } from "@/services/challenge";
import { useChallengeStore } from "@/stores/useChallengeStore";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import type { Challenge, ChallengeStepId } from "@/types/challenge";

const status = (challenge: Challenge, id: ChallengeStepId) => challenge.steps.find(step => step.id === id)?.status;

describe("town challenge service", () => {
  beforeEach(() => {
    useChallengeStore.setState({ friendInvited: false, businessInvited: false, shopSuggestions: {}, scannedShops: {} });
    useAppStore.setState({ session: { user: { id: "challenge-test", email: "test@example.test" }, createdAt: "2026-12-17" } });
    useMockAccountStore.setState({ accounts: {} });
  });

  it("has five steps worth 650 points and 25 of 25 T-shirts", async () => {
    const challenge = await getChallenge("default", true);
    expect(challenge.steps.map(step => step.points)).toEqual([50, 50, 50, 300, 200]);
    expect(challenge.maxPoints).toBe(650);
    expect([challenge.shirtsLeft, challenge.shirtsTotal]).toEqual([25, 25]);
    expect(status(challenge, "register")).toBe("done");
  });

  it("sharing with a friend only invites; the step is done when the friend signs up", async () => {
    expect(status(await getChallenge("default", true), "friend")).toBe("pending");
    markChallengeFriendInvited();
    expect(status(await getChallenge("default", true), "friend")).toBe("invited");
    expect(status(await getChallenge("friend-pending", true), "friend")).toBe("invited");
    expect(status(await getChallenge("friend-registered", true), "friend")).toBe("done");
  });

  it("inviting a business is done once shared", async () => {
    markChallengeBusinessInvited();
    markChallengeBusinessInvited();
    const challenge = await getChallenge("default", true);
    expect(status(challenge, "business")).toBe("done");
    expect(challenge.doneCount).toBe(2);
  });

  it("running out of T-shirts hides and locks nothing", async () => {
    const challenge = await getChallenge("shirts-out", true);
    expect(challenge.shirtsLeft).toBe(0);
    expect(challenge.steps).toHaveLength(5);
    expect(challenge.steps.some(step => step.locked)).toBe(false);
    expect(challenge.maxPoints).toBe(650);
  });

  it("without an account steps 2 to 5 are locked", async () => {
    const challenge = await getChallenge("guest", false);
    expect(challenge.steps.filter(step => step.locked).map(step => step.order)).toEqual([2, 3, 4, 5]);
    expect(challenge.doneCount).toBe(0);
  });

  it("parses the preview parameters", async () => {
    expect(parseChallengeState("all-done")).toBe("all-done");
    expect(parseChallengeState("nope")).toBe("default");
    expect([parseChallengeVariant(null), parseChallengeVariant("a")]).toEqual(["b", "a"]);
    expect((await getChallenge("all-done", true)).doneCount).toBe(5);
    await expect(getChallenge("error", true)).rejects.toThrow();
  });
  it("requires exactly three nonblank, distinct names, ignoring case and surrounding spaces", () => {
    expect(validChallengeShopNames(["Forn", "Cafè", "Llibreria"])).toBe(true);
    for (const names of [["Forn", "", "Cafè"], ["Forn", "Cafè", " "], ["Forn", " forn ", "Cafè"], ["Forn", "Cafè"]]) expect(validChallengeShopNames(names)).toBe(false);
  });

  it("submitting variant A completes shops and credits 300 only once", async () => {
    await expect(submitChallengeShops(["Forn", " forn ", "Cafè"])).rejects.toThrow();
    expect(status(await getChallenge("default", true, "a"), "shops")).toBe("pending");
    await submitChallengeShops(["Forn", "Cafè", "Llibreria"]);
    await submitChallengeShops(["Forn", "Cafè", "Llibreria"]);
    expect(status(await getChallenge("default", true, "a"), "shops")).toBe("done");
    expect(useMockAccountStore.getState().accounts["challenge-test"].transactions.filter(tx => tx.id === "challenge-shop-suggestions").map(tx => tx.points)).toEqual([300]);
    expect(status(await getChallenge("shops-0", true, "b"), "shops")).toBe("pending");
  });

  it("variant B starts at 0, 1 or 3 of three, with five shops", async () => {
    for (const count of [0, 1, 3] as const) {
      const challenge = await getChallenge(`shops-${count}`, true, "b");
      expect(challenge.shops).toHaveLength(5);
      expect(challenge.shopsScanned).toBe(count);
      expect(challenge.shopsTarget).toBe(3);
      expect(status(challenge, "shops")).toBe(count === 3 ? "done" : "pending");
    }
  });

  it("three unique scans complete the step with 100 each, never over 300", async () => {
    const challenge = await getChallenge("shops-0", true, "b");
    for (const shop of challenge.shops.slice(0, 3)) expect((await scanChallengeShop(shop.id, "shops-0")).puntsGuanyats).toBe(100);
    expect((await scanChallengeShop(challenge.shops[0].id, "shops-0")).puntsGuanyats).toBe(0);
    expect(status(await getChallenge("shops-0", true, "b"), "shops")).toBe("done");
    expect((await scanChallengeShop(challenge.shops[3].id, "shops-0")).puntsGuanyats).toBe(0);
    expect(useMockAccountStore.getState().accounts["challenge-test"].transactions.filter(tx => tx.id.startsWith("challenge-scan-")).reduce((sum, tx) => sum + tx.points, 0)).toBe(300);
  });

  it("supports an empty state and rejects guest scans", async () => {
    expect((await getChallenge("empty", true)).steps).toEqual([]);
    await expect(scanChallengeShop("challenge-forn", "guest")).rejects.toThrow();
  });

  it("keeps shop completion isolated between local accounts", async () => {
    await submitChallengeShops(["Forn", "Cafè", "Llibreria"]);
    await scanChallengeShop("challenge-fruiteria", "shops-0");
    useAppStore.setState({ session: { user: { id: "second-test", email: "second@example.test" }, createdAt: "2026-12-17" } });
    expect(status(await getChallenge("default", true, "a"), "shops")).toBe("pending");
    expect((await getChallenge("shops-0", true, "b")).shopsScanned).toBe(0);
  });

  it("default one-of-three includes the matching 100-point example credit", async () => {
    const challenge = await getChallenge("default", true, "b");
    expect(challenge.shopsScanned).toBe(1);
    for (const shop of challenge.shops.slice(1, 3)) await scanChallengeShop(shop.id, "default");
    expect(status(await getChallenge("default", true, "b"), "shops")).toBe("done");
    expect(useMockAccountStore.getState().accounts["challenge-test"].transactions.filter(tx => tx.id.startsWith("challenge-scan-default-")).reduce((sum, tx) => sum + tx.points, 0)).toBe(300);
  });

});
