import { beforeEach, describe, expect, it } from "vitest";
import { CHALLENGE_STEPS } from "@/data/challenge";
import { getChallenge, scanChallengeShop, submitChallengeShops, validChallengeShopNames, markChallengeBusinessInvited, markChallengeFriendInvited, parseChallengeState, parseChallengeVariant } from "@/services/challenge";
import { useChallengeStore } from "@/stores/useChallengeStore";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import { getMockAccountKey } from "@/services/mock/account";
import { accountTotals } from "@/types/mockAccount";
import type { Challenge, ChallengeStepId } from "@/types/challenge";

const status = (challenge: Challenge, id: ChallengeStepId) => challenge.steps.find(step => step.id === id)?.status;

describe("town challenge service", () => {
  beforeEach(() => {
    useChallengeStore.setState({ friendInvited: false, businessInvited: false, shopSuggestions: {}, scannedShops: {} });
    useAppStore.setState({ isShowcase: false, session: { user: { id: "challenge-test", email: "test@example.test" }, createdAt: "2026-12-17" } });
    useMockAccountStore.setState({ accounts: {} });
  });

  it("has four steps worth 450 points: sign up 50, three test shops 300, friend 50, shop invite 50", async () => {
    const challenge = await getChallenge("default", true);
    expect(challenge.steps.map(step => [step.id, step.points])).toEqual([["register", 50], ["shops", 300], ["friend", 50], ["business", 50]]);
    expect(challenge.maxPoints).toBe(450);
    expect(CHALLENGE_STEPS).toHaveLength(4);
    expect(status(challenge, "register")).toBe("done");
  });

  it("sharing with a friend completes the step at once; friend-pending stays reviewable", async () => {
    expect(status(await getChallenge("default", true), "friend")).toBe("pending");
    await markChallengeFriendInvited();
    expect(status(await getChallenge("default", true), "friend")).toBe("done");
    expect(status(await getChallenge("friend-pending", true), "friend")).toBe("invited");
    expect(status(await getChallenge("friend-registered", true), "friend")).toBe("done");
  });

  it("the demo route reaches 450 with only registration, three scans and both invitations in its history", async () => {
    useAppStore.getState().setShowcase(true);
    const accountKey = getMockAccountKey("challenge-test");
    const transactions = () => useMockAccountStore.getState().accounts[accountKey].transactions;
    const ledger = () => transactions().filter(tx => tx.id.startsWith("challenge-"));
    const start = await getChallenge("default", true);
    expect([start.doneCount, start.earnedPoints]).toEqual([1, 50]);
    expect(accountTotals(transactions())).toEqual({ balance: 50, earned: 50, spent: 0 });
    const seen = [start.earnedPoints];
    for (const shop of start.shops) { await scanChallengeShop(shop.id, "default"); seen.push((await getChallenge("default", true)).earnedPoints); }
    await markChallengeFriendInvited(); seen.push((await getChallenge("default", true)).earnedPoints);
    await markChallengeBusinessInvited(); await markChallengeBusinessInvited(); await markChallengeFriendInvited();
    const end = await getChallenge("default", true);
    expect([...seen, end.earnedPoints]).toEqual([50, 150, 250, 350, 400, 450]);
    expect([end.doneCount, end.total]).toEqual([4, 4]);
    expect(accountTotals(transactions())).toEqual({ balance: 450, earned: 450, spent: 0 });
    expect(transactions()).toHaveLength(6);
    expect(transactions().filter(tx => tx.id === "demo-registration").map(tx => tx.points)).toEqual([50]);
    expect(ledger().map(tx => tx.points).sort()).toEqual([100, 100, 100, 50, 50]);
    expect(ledger().filter(tx => tx.type !== "scan").map(tx => tx.type).sort()).toEqual(["invite_business", "invite_person"]);
  }, 20000);

  it("inviting a business is done once shared", async () => {
    await markChallengeBusinessInvited();
    await markChallengeBusinessInvited();
    const challenge = await getChallenge("default", true);
    expect(status(challenge, "business")).toBe("done");
    expect(challenge.doneCount).toBe(2);
  });

  it("without an account steps 2 to 4 are locked", async () => {
    const challenge = await getChallenge("guest", false);
    expect(challenge.steps.filter(step => step.locked).map(step => step.order)).toEqual([2, 3, 4]);
    expect(challenge.doneCount).toBe(0);
  });

  it("parses the preview parameters", async () => {
    expect(parseChallengeState("all-done")).toBe("all-done");
    expect(parseChallengeState("nope")).toBe("default");
    expect([parseChallengeVariant(null), parseChallengeVariant("a")]).toEqual(["b", "a"]);
    expect((await getChallenge("all-done", true)).doneCount).toBe(4);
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

  it("variant B starts at 0, 1 or 3 of three test shops", async () => {
    for (const count of [0, 1, 3] as const) {
      const challenge = await getChallenge(`shops-${count}`, true, "b");
      expect(challenge.shops).toHaveLength(3);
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

  it("the shops-1 preview includes the matching 100-point example credit, and the default starts at zero", async () => {
    expect((await getChallenge("default", true, "b")).shopsScanned).toBe(0);
    const challenge = await getChallenge("shops-1", true, "b");
    expect(challenge.shopsScanned).toBe(1);
    for (const shop of challenge.shops.slice(1, 3)) await scanChallengeShop(shop.id, "shops-1");
    expect(status(await getChallenge("shops-1", true, "b"), "shops")).toBe("done");
    expect(useMockAccountStore.getState().accounts["challenge-test"].transactions.filter(tx => tx.id.startsWith("challenge-scan-shops-1-")).reduce((sum, tx) => sum + tx.points, 0)).toBe(300);
  });

});
