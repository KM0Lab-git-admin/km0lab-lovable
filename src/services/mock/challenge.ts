import { useSurveyStore } from "@/stores/useSurveyStore";
import { z } from "zod";
import { CATEGORIES_ADHERITS } from "@/data/comerciosAdheridos";
import { loadMockAccount } from "@/services/mock/account";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import { accountTotals } from "@/types/mockAccount";
import type { DemoQrScanResult } from "@/types/demoQr";
import { useGiftStore } from "@/stores/useGiftStore";
import { CHALLENGE_SHIRTS, CHALLENGE_STEPS, CHALLENGE_SHOPS, CHALLENGE_SHOPS_TARGET, CHALLENGE_SHOP_POINTS } from "@/data/challenge";
import { useChallengeStore } from "@/stores/useChallengeStore";
import type { Challenge, ChallengePreviewState, ChallengeStepId, ChallengeStepStatus, ChallengeVariant } from "@/types/challenge";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const STATES: ChallengePreviewState[] = ["gift-form", "gift-sent", "gift-error", "gift-soldout", "survey-sent", "survey-loading", "survey-error", "shops-0", "shops-1", "shops-3", "empty", "guest", "loading", "error", "all-done", "friend-pending", "friend-registered", "shirts-out"];

export const parseChallengeState = (value: string | null): ChallengePreviewState =>
  STATES.find(state => state === value) ?? "default";
export const parseChallengeVariant = (value: string | null): ChallengeVariant => value === "a" ? "a" : "b";

function stepStatus(id: ChallengeStepId, state: ChallengePreviewState, isAuthed: boolean, shopsDone: boolean): ChallengeStepStatus {
  if (!isAuthed) return "pending";
  if (id === "register" || state === "all-done") return "done";
  const { friendInvited, businessInvited } = useChallengeStore.getState();
  if (id === "friend") {
    // The friend step is only done once the friend signs up, never by sharing.
    if (state === "friend-registered") return "done";
    return state === "friend-pending" || friendInvited ? "invited" : "pending";
  }
  if (id === "survey") return state === "survey-sent" || !!useSurveyStore.getState().records[useAppStore.getState().session?.user.id ?? ""] ? "done" : "pending";
  if (id === "shops") return shopsDone ? "done" : "pending";
  if (id === "business") return businessInvited ? "done" : "pending";
  return "pending";
}

/** Stock left after every local request; a forced `gift-sent` preview counts its own example request. */
function shirtsLeft(state: ChallengePreviewState): number {
  const requests = useGiftStore.getState().requests;
  const userId = useAppStore.getState().session?.user.id;
  const previewRequest = state === "gift-sent" && !(userId && requests[userId]) ? 1 : 0;
  return Math.max(0, CHALLENGE_SHIRTS.left - Object.keys(requests).length - previewRequest);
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
    shirtsTotal: CHALLENGE_SHIRTS.total,
    shirtsLeft: (state === "shirts-out" || state === "gift-soldout") ? 0 : shirtsLeft(state),
  };
}

export const markChallengeFriendInvited = (): void => useChallengeStore.getState().markFriendInvited();
/** Inviting a business counts once, when the neighbour comes back from sharing. */
export const markChallengeBusinessInvited = (): void => useChallengeStore.getState().markBusinessInvited();

export const challengeShopNamesSchema = z.array(z.string().trim().min(1)).length(3).refine(names => new Set(names.map(name => name.toLocaleLowerCase())).size === 3);
export const validChallengeShopNames = (names: string[]): boolean => challengeShopNamesSchema.safeParse(names).success;

/** Simulated submission only; no external delivery. */
export async function submitChallengeShops(names: string[]): Promise<void> {
  const parsed = challengeShopNamesSchema.parse(names);
  const userId = useAppStore.getState().session?.user.id;
  if (!userId) throw new Error("challenge_submission_unavailable");
  await delay(300);
  await loadMockAccount(userId);
  const account = useMockAccountStore.getState().accounts[userId];
  const transactionId = "challenge-shop-suggestions";
  if (!account.transactions.some(tx => tx.id === transactionId)) useMockAccountStore.getState().putAccount(userId, { ...account, transactions: [
    { id: transactionId, type: "scan", conceptKey: "challenge.step.shops", date: new Date().toISOString(), points: 300 }, ...account.transactions,
  ] });
  useChallengeStore.getState().submitShops(userId, parsed);
}

function challengeShops(state: ChallengePreviewState) {
  const seedCount = state === "shops-0" ? 0 : state === "shops-3" || state === "all-done" ? 3 : 1;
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
  // Read after the await so concurrent/repeated clicks cannot award twice.
  const current = challengeShops(state);
  const already = current.find(item => item.id === shopId)?.scanned;
  const points = !already && current.filter(item => item.scanned).length < CHALLENGE_SHOPS_TARGET ? CHALLENGE_SHOP_POINTS : 0;
  const account = useMockAccountStore.getState().accounts[userId];
  const transactionId = `challenge-scan-${state}-${shopId}`;
  const transactions = points > 0 && !account.transactions.some(tx => tx.id === transactionId)
    ? [{ id: transactionId, type: "scan" as const, conceptKey: "points.history.type.scan" as const, place: shop.name, date: new Date().toISOString(), points }, ...account.transactions] : account.transactions;
  useMockAccountStore.getState().putAccount(userId, { ...account, transactions });
  useChallengeStore.getState().markShopScanned(userId, state, shopId);
  const total = accountTotals(transactions).balance;
  return { comercId: shop.id, comercNom: shop.name, puntsGuanyats: points, totalPunts: total, nivell: Math.floor(total / 1000) + 1 };
}

/** Explicit preview scans include matching local credits, not just a checked row. */
async function seedShopCredits(state: ChallengePreviewState): Promise<void> {
  const userId = useAppStore.getState().session?.user.id;
  if (!userId || state === "guest" || state === "empty") return;
  await loadMockAccount(userId);
  const count = state === "shops-0" ? 0 : state === "shops-3" || state === "all-done" ? 3 : 1;
  const account = useMockAccountStore.getState().accounts[userId];
  const seeds = CHALLENGE_SHOPS.slice(0, count).filter(shop => !account.transactions.some(tx => tx.id === `challenge-scan-${state}-${shop.id}`)).map(shop => ({
    id: `challenge-scan-${state}-${shop.id}`, type: "scan" as const, conceptKey: "points.history.type.scan" as const, place: shop.name, date: new Date().toISOString(), points: CHALLENGE_SHOP_POINTS,
  }));
  if (seeds.length) useMockAccountStore.getState().putAccount(userId, { ...account, transactions: [...seeds, ...account.transactions] });
}
