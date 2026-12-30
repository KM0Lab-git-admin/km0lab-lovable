import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RedeemMerchandiseOverlay from "@/components/RedeemMerchandiseOverlay";
import { REDEMPTIONS } from "@/data/redemptions";
import { REWARDS } from "@/data/rewards";
import { createSampleAccount } from "@/services/mock/account";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";
import type { PickupShop } from "@/types/redemption";
import { apiShop } from "@/test/shopFixtures";

vi.mock("@/services/shopsApi", () => ({
  listPublicShops: vi.fn(async () => [apiShop("forn-rovira", "Forn Rovira", "bakery", { address: "C. de Mar, 14" }), apiShop("cafe", "Cafè de la Plaça", "cafe")]),
  listPublicPromotions: vi.fn(async () => []), listShopCategories: vi.fn(async () => []),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const mounted: { root: Root; container: HTMLDivElement; client: QueryClient }[] = [];
const text = () => document.body.textContent ?? "";
const buttons = () => Array.from(document.querySelectorAll("button"));
const button = (label: string) => {
  const hit = buttons().find(item => item.textContent?.trim() === label);
  if (!hit) throw new Error(`Missing button ${label}: ${text()}`);
  return hit;
};
const click = (element: HTMLElement) => act(() => element.click());
async function waitFor(assertion: () => void) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try { assertion(); return; } catch (error) {
      if (attempt === 79) throw error;
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 25)); });
    }
  }
}

function renderOverlay(path = "/rewards", onConfirmed = vi.fn(async (_shop: PickupShop) => REDEMPTIONS[0])) {
  const reward = REWARDS.find(item => item.id === "gorra-km0");
  if (!reward) throw new Error("Missing physical reward");
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container, client });
  const tree: ReactNode = <QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}>
    <RedeemMerchandiseOverlay reward={reward} currentPoints={1000} onClose={vi.fn()} onConfirmed={onConfirmed} />
  </MemoryRouter></QueryClientProvider>;
  act(() => root.render(tree));
  return onConfirmed;
}

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ lang: "es", postalCode: "08380", town: "Malgrat de Mar", session: { user: { id: "pickup-flow", email: "pickup@example.test" }, createdAt: new Date().toISOString() } });
  useMockAccountStore.setState({ accounts: { "pickup-flow": createSampleAccount() } });
});

afterEach(() => {
  for (const { root, container, client } of mounted.splice(0)) {
    act(() => root.unmount());
    client.clear();
    container.remove();
  }
  vi.restoreAllMocks();
});

describe("physical reward three-step redemption", () => {
  it("requires a shop and finishes with its delivery message and no code", async () => {
    const onConfirmed = renderOverlay();
    click(button("Continuar"));
    expect(button("Confirmar canje")).toBeDisabled();
    await waitFor(() => expect(text()).toContain("Forn Rovira"));
    expect(text()).toContain("Donde ya has escaneado");
    expect(text()).toContain("Otros comercios");
    expect(button("Confirmar canje")).toBeDisabled();
    const shop = Array.from(document.querySelectorAll<HTMLElement>('[role="radio"]')).find(item => item.textContent?.includes("Forn Rovira"));
    if (!shop) throw new Error("Missing shop option");
    click(shop);
    expect(button("Confirmar canje")).not.toBeDisabled();
    click(button("Confirmar canje"));
    await waitFor(() => expect(text()).toContain("Te avisaremos cuando esté en Forn Rovira."));
    expect(onConfirmed).toHaveBeenCalledWith(expect.objectContaining({ id: "forn-rovira", name: "Forn Rovira", address: "C. de Mar, 14" }));
    expect(text()).not.toContain("Código de canje");
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1);
  });

  it("forces four loading rows with ?pickup=loading", async () => {
    renderOverlay("/rewards?pickup=loading");
    click(button("Continuar"));
    await waitFor(() => expect(document.querySelectorAll('[data-testid="shop-pickup-skeleton"]')).toHaveLength(4));
    expect(text()).toContain("Cargando comercios…");
  });

  it("forces empty with ?pickup=empty and returns to the summary", async () => {
    renderOverlay("/rewards?pickup=empty");
    click(button("Continuar"));
    await waitFor(() => expect(text()).toContain("Aún no hay comercios donde recogerlo."));
    expect(buttons().filter(item => item.textContent?.trim() === "Volver")).toHaveLength(1);
    click(button("Volver"));
    await waitFor(() => expect(text()).toContain("Saldo después del canje"));
  });

  it("forces a recoverable error with ?pickup=error", async () => {
    renderOverlay("/rewards?pickup=error");
    click(button("Continuar"));
    await waitFor(() => expect(text()).toContain("No se han podido cargar los comercios."));
    click(button("Reintentar"));
    await waitFor(() => expect(text()).toContain("Forn Rovira"));
  });
});
