import { z } from "zod";
import { CATEGORIES_ADHERITS } from "@/data/comerciosAdheridos";
import { getMockAccountKey, loadMockAccount } from "@/services/mock/account";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import { accountTotals } from "@/types/mockAccount";
import type { DemoQrScanResult } from "@/types/demoQr";
import { CHALLENGE_STEPS, CHALLENGE_SHOPS, CHALLENGE_SHOPS_TARGET, CHALLENGE_SHOP_POINTS } from "@/data/challenge";
import { useChallengeStore } from "@/stores/useChallengeStore";
import type { Challenge, ChallengePreviewState, ChallengeStepId, ChallengeStepStatus, ChallengeVariant } from "@/types/challenge";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const STATES: ChallengePreviewState[] = ["shops-0", "shops-1", "shops-3", "empty", "guest", "loading", "error", "all-done", "friend-pending", "friend-registered"];

export const parseChallengeState = (value: string | null): ChallengePreviewState =>
  STATES.find(state => state === value) ?? "default";
export const parseChallengeVariant = (value: string | null): ChallengeVariant => value === "a" ? "a" : "b";

function stepStatus(id: ChallengeStepId, state: ChallengePreviewState, isAuthed: boolean, shopsDone: boolean): ChallengeStepStatus {
  if (!isAuthed) return "pending";
  if (id === "register" || state === "all-done") return "done";
  const { friendInvited, businessInvited } = useChallengeStore.getState();
  if (id === "friend") {
    // In the demo sharing completes the step; `friend-pending` keeps the waiting state reviewable.
    if (state === "friend-pending") return "invited";
    return state === "friend-registered" || friendInvited ? "done" : "pending";
  }
  if (id === "shops") return shopsDone ? "done" : "pending";
  if (id === "business") return businessInvited ? "done" : "pending";
  return "pending";
}

/** Example challenge; `loading` never resolves and `error` rejects so each screen state can be reviewed. */
export async function getChallenge(state: ChallengePreviewState, isAuthed: boolean, variant: ChallengeVariant = "b"): Promise<Challenge> {
  if (state === "loading") return new Promise<Challenge>(() => undefined);
  await delay(350);
  if (state === "error") throw new Error("challenge_unavailable");
  if (variant === "b" && isAuthed) await seedShopCredits(state);
  const shops = challengeShops(state);
  const shopsScanned = Math.min(shops.filter(shop => shop.scanned).length, CHALLENGE_SHOPS_TARGET);
  const shopsSubmitted = (useChallengeStore.getState().shopSuggestions?.[useAppStore.getState().session?.user.id ?? ""] ?? []).length === 3;
  const shopsDone = variant === "a" ? shopsSubmitted : shopsScanned === CHALLENGE_SHOPS_TARGET;
  const steps = (state === "empty" ? [] : CHALLENGE_STEPS).map((step, index) => ({ ...step, order: index + 1, status: stepStatus(step.id, state, isAuthed, shopsDone), locked: !isAuthed && step.id !== "register" }));
  return {
    shops, shopsScanned, shopsTarget: CHALLENGE_SHOPS_TARGET, shopsSubmitted,
    steps,
    doneCount: steps.filter(step => step.status === "done").length,
    total: steps.length,
    maxPoints: steps.reduce((sum, step) => sum + step.points, 0),
    earnedPoints: steps.reduce((sum, step) => sum + (step.status === "done" ? step.points : step.id === "shops" && variant === "b" ? shopsScanned * CHALLENGE_SHOP_POINTS : 0), 0),
  };
}

/** Adds a step's points to the local ledger once, at the moment of sharing, like a scan does. */
async function creditShare(id: "friend" | "business"): Promise<void> {
  const userId = useAppStore.getState().session?.user.id;
  if (!userId) throw new Error("challenge_share_unavailable");
  await loadMockAccount(userId);
  const accountKey = getMockAccountKey(userId);
  const account = useMockAccountStore.getState().accounts[accountKey];
  const transactionId = `challenge-${id}`;
  const points = CHALLENGE_STEPS.find(step => step.id === id)?.points ?? 0;
  if (!account.transactions.some(tx => tx.id === transactionId)) useMockAccountStore.getState().putAccount(accountKey, { ...account, transactions: [
    { id: transactionId, type: id === "friend" ? "invite_person" as const : "invite_business" as const, conceptKey: id === "friend" ? "challenge.step.friend" as const : "challenge.step.business" as const, date: new Date().toISOString(), points }, ...account.transactions,
  ] });
}

/** Sharing with a friend completes the step and credits it once. */
export async function markChallengeFriendInvited(): Promise<void> { await creditShare("friend"); useChallengeStore.getState().markFriendInvited(); }
/** Inviting a business counts once, when the neighbour comes back from sharing. */
export async function markChallengeBusinessInvited(): Promise<void> { await creditShare("business"); useChallengeStore.getState().markBusinessInvited(); }

export const challengeShopNamesSchema = z.array(z.string().trim().min(1)).length(3).refine(names => new Set(names.map(name => name.toLocaleLowerCase())).size === 3);
export const validChallengeShopNames = (names: string[]): boolean => challengeShopNamesSchema.safeParse(names).success;

/** Simulated submission only; no external delivery. */
export async function submitChallengeShops(names: string[]): Promise<void> {
  const parsed = challengeShopNamesSchema.parse(names);
  const userId = useAppStore.getState().session?.user.id;
  if (!userId) throw new Error("challenge_submission_unavailable");
  await delay(300);
  await loadMockAccount(userId);
  const accountKey = getMockAccountKey(userId);
  const account = useMockAccountStore.getState().accounts[accountKey];
  const transactionId = "challenge-shop-suggestions";
  if (!account.transactions.some(tx => tx.id === transactionId)) useMockAccountStore.getState().putAccount(accountKey, { ...account, transactions: [
    { id: transactionId, type: "scan", conceptKey: "challenge.step.shops", date: new Date().toISOString(), points: 300 }, ...account.transactions,
  ] });
  useChallengeStore.getState().submitShops(userId, parsed);
}

/** The route starts with no scans; only explicit preview states pre-scan businesses. */
const seededScans = (state: ChallengePreviewState): number => state === "shops-1" ? 1 : state === "shops-3" || state === "all-done" ? 3 : 0;

function challengeShops(state: ChallengePreviewState) {
  const seedCount = seededScans(state);
  const scanned = new Set([...CHALLENGE_SHOPS.slice(0, seedCount).map(shop => shop.id), ...(useChallengeStore.getState().scannedShops?.[useAppStore.getState().session?.user.id ?? ""]?.[state] ?? [])]);
  return (state === "empty" ? [] : CHALLENGE_SHOPS).map((shop, index) => ({ ...shop, order: index + 1, kind: "shop" as const, categoryEmoji: CATEGORIES_ADHERITS.find(category => category.slug === shop.categorySlug)?.emoji ?? "🏷️", qrPayload: `KM0-CHALLENGE:${shop.id}`, scanned: scanned.has(shop.id) }));
}

/** Local example scan, idempotent and capped at three rewarded businesses. */
export async function scanChallengeShop(shopId: string, state: ChallengePreviewState): Promise<DemoQrScanResult> {
  const userId = useAppStore.getState().session?.user.id;
  const shop = challengeShops(state).find(item => item.id === shopId);
  if (!userId || !shop || state === "guest") throw new Error("challenge_scan_unavailable");
  await delay(300);
  await seedShopCredits(state);
  await loadMockAccount(userId);
  const accountKey = getMockAccountKey(userId);
  // Read after the await so concurrent/repeated clicks cannot award twice.
  const current = challengeShops(state);
  const already = current.find(item => item.id === shopId)?.scanned;
  const points = !already && current.filter(item => item.scanned).length < CHALLENGE_SHOPS_TARGET ? CHALLENGE_SHOP_POINTS : 0;
  const account = useMockAccountStore.getState().accounts[accountKey];
  const transactionId = `challenge-scan-${state}-${shopId}`;
  const transactions = points > 0 && !account.transactions.some(tx => tx.id === transactionId)
    ? [{ id: transactionId, type: "scan" as const, conceptKey: "points.history.type.scan" as const, place: shop.name, date: new Date().toISOString(), points }, ...account.transactions] : account.transactions;
  useMockAccountStore.getState().putAccount(accountKey, { ...account, transactions });
  useChallengeStore.getState().markShopScanned(userId, state, shopId);
  const total = accountTotals(transactions).balance;
  return { comercId: shop.id, comercNom: shop.name, puntsGuanyats: points, totalPunts: total, nivell: Math.floor(total / 1000) + 1 };
}

/** Explicit preview scans include matching local credits, not just a checked row. */
async function seedShopCredits(state: ChallengePreviewState): Promise<void> {
  const userId = useAppStore.getState().session?.user.id;
  if (!userId || state === "guest" || state === "empty") return;
  await loadMockAccount(userId);
  const accountKey = getMockAccountKey(userId);
  const count = seededScans(state);
  const account = useMockAccountStore.getState().accounts[accountKey];
  const seeds = CHALLENGE_SHOPS.slice(0, count).filter(shop => !account.transactions.some(tx => tx.id === `challenge-scan-${state}-${shop.id}`)).map(shop => ({
    id: `challenge-scan-${state}-${shop.id}`, type: "scan" as const, conceptKey: "points.history.type.scan" as const, place: shop.name, date: new Date().toISOString(), points: CHALLENGE_SHOP_POINTS,
  }));
  if (seeds.length) useMockAccountStore.getState().putAccount(accountKey, { ...account, transactions: [...seeds, ...account.transactions] });
}
