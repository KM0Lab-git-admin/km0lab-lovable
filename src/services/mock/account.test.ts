import { beforeEach, describe, expect, it } from "vitest";
import { createSampleAccount, getMockAccountKey, loadMockAccount, redeemMockReward } from "@/services/mock/account";
import { isPendingRedemption } from "@/types/redemption";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import { useAppStore } from "@/stores/useAppStore";
import { accountTotals } from "@/types/mockAccount";
import { REWARDS } from "@/data/rewards";
import { POINTS_ACTIONS } from "@/data/pointsActions";
import { REDEMPTIONS } from "@/data/redemptions";

beforeEach(() => {
  useMockAccountStore.setState({ accounts: {} });
  useAppStore.setState({ isShowcase: false, session: { user: { id: "account-test", email: "test@example.test" }, createdAt: new Date().toISOString() } });
});

describe("coherent frontend pilot account", () => {
  it("uses 50 sample signup points", () => expect(POINTS_ACTIONS.find(action => action.id === "signup")?.points).toBe(50));
  it("starts a demo registration with only 50 signup points and keeps the real sample account separate", async () => {
    const userId = "demo-account";
    useAppStore.setState({ isShowcase: true, session: { user: { id: userId, email: "demo@example.test" }, createdAt: "2026-12-30T10:00:00.000Z" } });
    const demo = await loadMockAccount(userId);
    expect(accountTotals(demo.transactions)).toEqual({ balance: 50, earned: 50, spent: 0 });
    expect(demo.transactions).toEqual([{ id: "demo-registration", type: "signup", conceptKey: "points.history.type.signup", date: "2026-12-30T10:00:00.000Z", points: 50 }]);
    expect(demo.redemptions).toEqual([]);
    expect(useMockAccountStore.getState().accounts[getMockAccountKey(userId, true)]).toEqual(demo);
    useAppStore.getState().setShowcase(false);
    const real = await loadMockAccount(userId);
    expect(real).toEqual(createSampleAccount());
    expect(useMockAccountStore.getState().accounts[userId]).toEqual(real);
  });
  it("starts a newly verified real account with the balance returned by UAT", async () => {
    const userId = "api-account";
    useAppStore.setState({ isShowcase: false, session: { user: { id: userId, email: "api@example.test", name: "Aina", points: 275 }, createdAt: "2026-12-30T10:00:00.000Z" } });
    const account = await loadMockAccount(userId);
    expect(accountTotals(account.transactions).balance).toBe(275);
    expect(account.redemptions).toEqual([]);
  });
  it("uses 100 sample scan points", () => expect(POINTS_ACTIONS.find(action => action.id === "scan")?.points).toBe(100));
  it("uses 50 sample invite-a-friend points", () => expect(POINTS_ACTIONS.find(action => action.id === "invite_friend")?.points).toBe(50));
  it("retains a signed negative balance rather than an absolute value", () => {
    expect(accountTotals([{ id: "test", type: "redeem", conceptKey: "points.history.type.redeem", date: "2026-11-19", points: -40 }]).balance).toBe(-40);
  });
  it("counts on-route and ready-for-pickup rewards as active", () => {
    expect(REDEMPTIONS.filter(isPendingRedemption).map(item => item.status).sort()).toEqual(["pending", "ready", "ready"]);
    expect(REDEMPTIONS.filter(isPendingRedemption).every(item => item.pickupStatus === "en_route" || item.pickupStatus === "ready_for_pickup")).toBe(true);
  });
  it("has exactly one signed transaction for each seeded redemption", () => {
    const sample = createSampleAccount();
    for (const redemption of sample.redemptions) {
      expect(sample.transactions.filter(tx => tx.id === `redemption-${redemption.id}`).map(tx => tx.points)).toEqual([-redemption.costPoints]);
    }
    expect(sample.transactions.filter(tx => tx.type === "invitation").reduce((sum, tx) => sum + tx.points, 0)).toBe(50);
  });
  it("deducts 50 once and records the same code in canjes and history", async () => {
    const sample = await loadMockAccount("account-test");
    const before = accountTotals(sample.transactions).balance;
    const reward = REWARDS.find(item => item.id === "val-5eur");
    if (!reward) throw new Error("Missing test reward");
    const redemption = await redeemMockReward(reward, "12345");
    const account = useMockAccountStore.getState().accounts["account-test"];
    expect(accountTotals(account.transactions).balance).toBe(before - 50);
    expect(account.redemptions.find(item => item.id === redemption.id)?.code).toBe("12345");
    expect(account.transactions.find(tx => tx.id === `redemption-${redemption.id}`)?.points).toBe(-50);
    expect(useMockAccountStore.getState().accounts["other-account"]).toBeUndefined();
  });
  it("rejects a visitor redemption without changing any account", async () => {
    await loadMockAccount("account-test");
    const before = useMockAccountStore.getState().accounts;
    useAppStore.setState({ session: null });
    await expect(redeemMockReward(REWARDS[0], "12345")).rejects.toThrow();
    expect(useMockAccountStore.getState().accounts).toBe(before);
  });
  it("keeps ready sample pickup valid and expired examples in the past", () => {
    const ready = REDEMPTIONS.find(item => item.status === "ready");
    const expired = REDEMPTIONS.find(item => item.status === "expired");
    expect(new Date(ready?.expiresAt ?? "").getTime()).toBeGreaterThan(Date.now());
    expect(new Date(expired?.expiresAt ?? "").getTime()).toBeLessThan(Date.now());
  });
});