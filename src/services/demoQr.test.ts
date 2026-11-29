import { beforeEach, describe, expect, it } from "vitest";
import { isDemoVideoSeen, listDemoQrShops, parseDemoQrMode, scanDemoShop, setDemoVideoSeen } from "@/services/demoQr";
import { DEMO_QR_INITIAL_SCANNED } from "@/data/demoQrShops";
import { useAppStore } from "@/stores/useAppStore";
import { useDemoQrStore } from "@/stores/useDemoQrStore";

describe("demo QR service", () => {
  beforeEach(() => {
    useDemoQrStore.setState({ scannedIds: DEMO_QR_INITIAL_SCANNED, videoSeen: false });
    useAppStore.getState().setSession({ user: { id: "demo-user", email: "demo@example.com" }, createdAt: new Date().toISOString() });
  });

  it("starts with 3 of 10 scanned (7 shops, 3 services)", async () => {
    const list = await listDemoQrShops("default");
    expect(list.scannedCount).toBe(3);
    expect(list.total).toBe(10);
    expect(list.shops.filter(shop => shop.kind === "service")).toHaveLength(3);
  });

  it("scanning marks the business and raises progress", async () => {
    await scanDemoShop("demo-fruiteria-sol");
    const before = (await listDemoQrShops("default")).scannedCount;
    const result = await scanDemoShop("demo-peixateria-del-port");
    const list = await listDemoQrShops("default");
    expect(result.comercNom).toBe("Peixateria del Port");
    expect(list.scannedCount).toBe(before + 1);
    expect(list.shops.find(shop => shop.id === "demo-peixateria-del-port")?.scanned).toBe(true);
  });

  it("forces every preview state from ?demo=", async () => {
    expect(parseDemoQrMode("guest")).toBe("guest");
    expect(parseDemoQrMode("nope")).toBe("default");
    await expect(listDemoQrShops("error")).rejects.toThrow();
    expect((await listDemoQrShops("all-scanned")).scannedCount).toBe(10);
  });

  it("remembers the intro video once seen", () => {
    expect(isDemoVideoSeen()).toBe(false);
    setDemoVideoSeen(true);
    expect(isDemoVideoSeen()).toBe(true);
  });
});
