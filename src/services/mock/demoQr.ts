import { CATEGORIES_ADHERITS } from "@/data/comerciosAdheridos";
import { DEMO_QR_SHOPS } from "@/data/demoQrShops";
import { MOCK_POINTS } from "@/data/mockPointsConfig";
import { loadMockAccount } from "@/services/mock/account";
import { useAppStore } from "@/stores/useAppStore";
import { useDemoQrStore } from "@/stores/useDemoQrStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import { accountTotals } from "@/types/mockAccount";
import type { DemoQrList, DemoQrPreviewMode, DemoQrScanResult } from "@/types/demoQr";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const MODES: DemoQrPreviewMode[] = ["guest", "loading", "error", "all-scanned", "video-first"];

export const parseDemoQrMode = (value: string | null): DemoQrPreviewMode =>
  MODES.find(mode => mode === value) ?? "default";

/** Example list; `loading` never resolves and `error` rejects so each screen state can be reviewed. */
export async function listDemoQrShops(mode: DemoQrPreviewMode): Promise<DemoQrList> {
  if (mode === "loading") return new Promise<DemoQrList>(() => undefined);
  await delay(350);
  if (mode === "error") throw new Error("demo_qr_unavailable");
  const scannedIds = useDemoQrStore.getState().scannedIds;
  const shops = DEMO_QR_SHOPS.map(shop => ({ ...shop, categoryEmoji: CATEGORIES_ADHERITS.find(category => category.slug === shop.categorySlug)?.emoji ?? "🏷️", qrPayload: `KM0-DEMO:${shop.id}`, scanned: mode === "all-scanned" || scannedIds.includes(shop.id) }));
  return { shops, scannedCount: shops.filter(shop => shop.scanned).length, total: shops.length };
}

/** Simulated scan on this device: marks the business and adds its signed ledger entry once. */
export async function scanDemoShop(shopId: string): Promise<DemoQrScanResult> {
  const shop = DEMO_QR_SHOPS.find(item => item.id === shopId);
  const userId = useAppStore.getState().session?.user.id;
  if (!shop || !userId) throw new Error("demo_scan_unavailable");
  await delay(300);
  await loadMockAccount(userId);
  const account = useMockAccountStore.getState().accounts[userId];
  if (!account) throw new Error("demo_scan_unavailable");
  const transactionId = `demo-scan-${shop.id}`;
  const already = account.transactions.some(tx => tx.id === transactionId);
  const transactions = already ? account.transactions : [{ id: transactionId, type: "scan" as const, conceptKey: "points.history.type.scan" as const, place: shop.name, date: new Date().toISOString(), points: MOCK_POINTS.scan }, ...account.transactions];
  if (!already) useMockAccountStore.getState().putAccount(userId, { ...account, transactions });
  useDemoQrStore.getState().markScanned(shop.id);
  const total = accountTotals(transactions).balance;
  return { comercId: shop.id, comercNom: shop.name, puntsGuanyats: MOCK_POINTS.scan, totalPunts: total, nivell: Math.floor(total / 1000) + 1 };
}

export const isDemoVideoSeen = (): boolean => useDemoQrStore.getState().videoSeen;
export const setDemoVideoSeen = (seen: boolean): void => useDemoQrStore.getState().setVideoSeen(seen);
