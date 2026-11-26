import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PostalCode from "@/pages/PostalCode";
import { getTownArtUrl } from "@/services/townsApi";
import { useAppStore } from "@/stores/useAppStore";
import { resolveTerritory } from "@/services/territory";
import { t } from "@/lib/i18n";
import mapAsset from "@/assets/postal-code-map.png.asset.json";

vi.mock("@/services/townsApi", () => ({ listTownChoices: vi.fn(async () => [{ id: "m", name: "Baix Montseny", artUrl: null, towns: [{ id: "b", name: "Breda", postalCodes: ["17400"], artUrl: null }, { id: "h", name: "Hostalric", postalCodes: ["17450"], artUrl: null }, { id: "r", name: "Riells i Viabrea", postalCodes: ["17404"], artUrl: null }] }]), getCachedTownArtUrl: () => null, getCachedTownChoices: () => null, getTownArtUrl: vi.fn(async (postalCode: string) => postalCode === "17400" ? "https://api.uat.km0lab.com/art/reference?v=123" : null) }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root | null = null;
const container = document.createElement("div");
beforeEach(() => {
  vi.mocked(getTownArtUrl).mockReset();
  vi.mocked(getTownArtUrl).mockImplementation(async postalCode => postalCode === "17400" ? "https://api.uat.km0lab.com/art/reference?v=123" : null);
});
afterEach(() => { act(() => root?.unmount()); root = null; });
function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  root = createRoot(container);
  act(() => root?.render(<QueryClientProvider client={client}><MemoryRouter><PostalCode /></MemoryRouter></QueryClientProvider>));
  return container;
}
function change(value: string) {
  const input = container.querySelector("input");
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  if (!input || !setter) throw new Error("Missing postal code input");
  act(() => { setter.call(input, value); input.dispatchEvent(new Event("input", { bubbles: true })); });
}
async function until(check: () => void) {
  await vi.waitFor(async () => {
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
    check();
  }, { timeout: 2000 });
}

describe("town choices prefetch", () => {
  it("requests the list on mount without opening the sheet", async () => {
    const { listTownChoices } = await import("@/services/townsApi");
    vi.mocked(listTownChoices).mockClear();
    setup();
    await until(() => expect(listTownChoices).toHaveBeenCalledTimes(1));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});

describe("postal code artwork", () => {
  it("shows town artwork with 17400 and restores the map when cleared", async () => {
    setup();
    const src = "https://api.uat.km0lab.com/art/reference?v=123";
    change("17400");
    await until(() => expect(container.querySelector(`img[src="${src}"]`)).not.toBeNull());
    expect(container.querySelector(`img[src="${mapAsset.url}"]`)?.getAttribute("aria-hidden")).toBe("false");
    const image = container.querySelector(`img[src="${src}"]`);
    if (!image) throw new Error("Missing pending artwork");
    expect(image.parentElement?.getAttribute("aria-hidden")).toBe("true");
    act(() => image.dispatchEvent(new Event("load")));
    expect(container.querySelector(`img[src="${mapAsset.url}"]`)?.getAttribute("aria-hidden")).toBe("true");
    expect(image.parentElement?.getAttribute("aria-hidden")).toBe("false");
    change("");
    await until(() => expect(container.querySelector(`img[src="${src}"]`)).toBeNull());
    expect(container.querySelector(`img[src="${mapAsset.url}"]`)?.getAttribute("aria-hidden")).toBe("false");
  });
  it("keeps the map when the resolved illustration fails to load", async () => {
    setup();
    change("17400");
    const src = "https://api.uat.km0lab.com/art/reference?v=123";
    await until(() => expect(container.querySelector(`img[src="${src}"]`)).not.toBeNull());
    const image = container.querySelector(`img[src="${src}"]`);
    if (!image) throw new Error("Missing pending artwork");
    act(() => image.dispatchEvent(new Event("error")));
    expect(container.querySelector(`img[src="${mapAsset.url}"]`)?.getAttribute("aria-hidden")).toBe("false");
    expect(image.parentElement?.getAttribute("aria-hidden")).toBe("true");
  });
  it("keeps the map with 17404 even after a town with artwork", async () => {
    setup();
    change("17400");
    await until(() => expect(container.querySelectorAll('img[alt=""]')).toHaveLength(1));
    change("17404");
    await until(() => expect(container.querySelector("h1")?.textContent).toContain("Riells i Viabrea"));
    await until(() => expect(container.querySelectorAll('img[alt=""]')).toHaveLength(0));
    expect(container.querySelector(`img[src="${mapAsset.url}"]`)?.getAttribute("aria-hidden")).toBe("false");
  });
  it("keeps the map when the API gives 17400 no artwork", async () => {
    vi.mocked(getTownArtUrl).mockResolvedValue(null);
    setup();
    change("17400");
    await until(() => expect(container.querySelector("h1")?.textContent).toContain("Breda"));
    await until(() => expect(getTownArtUrl).toHaveBeenCalledWith("17400"));
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 100)); });
    expect(container.querySelectorAll('img[alt=""]')).toHaveLength(0);
    expect(container.querySelector(`img[src="${mapAsset.url}"]`)?.getAttribute("aria-hidden")).toBe("false");
  });
});
describe("postal code town choice", () => {
  const button = (label: string) => [...container.querySelectorAll("button")].find(b => b.textContent === label) as HTMLButtonElement | undefined;
  it("opens the choice sheet with 00000 and never reports not found", async () => {
    setup();
    change("00000");
    await until(() => expect(container.querySelector("[role=dialog]")).not.toBeNull());
    expect(container.textContent).not.toContain(t("postal.error_notfound", "ca"));
    expect(button(t("common.continue", "ca"))?.disabled).toBe(true);
  });
  it("leaves other codes unchanged", async () => {
    setup();
    change("17400");
    await until(() => expect(container.querySelector("h1")?.textContent).toContain("Breda"));
    expect(container.querySelector("[role=dialog]")).toBeNull();
  });
  it("enters a grouped choice, marks the showcase and clears it with a real code", async () => {
    setup();
    change("00000");
    await until(() => expect(container.querySelector("[role=radio]")).not.toBeNull());
    expect(button(t("demo.enter", "ca"))?.disabled).toBe(true);
    act(() => (container.querySelector("[role=radio]") as HTMLButtonElement).click());
    expect(button(t("demo.enter", "ca"))?.disabled).toBe(false);
    act(() => button(t("demo.enter", "ca"))?.click());
    expect(useAppStore.getState().isShowcase).toBe(true);
    expect(useAppStore.getState().postalCode).toBe("17400");
    expect(resolveTerritory("17400")?.towns).toHaveLength(3);
    act(() => root?.unmount()); root = null;
    setup();
    change("08380");
    await until(() => expect(button(t("common.continue", "ca"))?.disabled).toBe(false));
    act(() => button(t("common.continue", "ca"))?.click());
    expect(useAppStore.getState().isShowcase).toBe(false);
  });
});
