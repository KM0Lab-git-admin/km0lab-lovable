import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import PremisCanjats from "@/pages/PremisCanjats";
import { createSampleAccount } from "@/services/mock/account";
import { useAppStore } from "@/stores/useAppStore";
import { useMockAccountStore } from "@/stores/useMockAccountStore";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const mounted: { root: Root; container: HTMLDivElement }[] = [];
const text = () => document.body.textContent ?? "";
const cards = () => Array.from(document.querySelectorAll("article"));
const cardWith = (label: string) => {
  const card = cards().find(item => item.textContent?.includes(label));
  if (!card) throw new Error(`Missing card ${label}: ${text()}`);
  return card;
};
const click = (element: HTMLElement) => act(() => element.click());

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  const tree: ReactNode = <QueryClientProvider client={client}><MemoryRouter initialEntries={["/redeemed-rewards"]}><PremisCanjats /></MemoryRouter></QueryClientProvider>;
  act(() => root.render(tree));
}

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ lang: "es", session: { user: { id: "pickup-cards", email: "pickup@example.test" }, createdAt: new Date().toISOString() } });
  useMockAccountStore.setState({ accounts: { "pickup-cards": createSampleAccount() } });
});

afterEach(() => {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
});

describe("physical redemption pickup cards", () => {
  it("shows on-route, ready and picked-up badges with the pickup shop", () => {
    renderPage();
    expect(text()).toContain("De camino");
    expect(text()).toContain("Ya puedes recogerlo");
    expect(text()).toContain("Recogido");
    expect(text()).toContain("Recogida en Forn Rovira");
    expect(text()).toContain("C. de Mar, 14");
  });

  it("shows the five-digit code and copy action only when ready for pickup", () => {
    renderPage();
    const enRoute = cardWith("De camino");
    const ready = cardWith("48216");
    const pickedUp = cardWith("Gorra KM0 LAB");
    expect(enRoute).toHaveTextContent("El código aparecerá cuando esté en la tienda.");
    expect(enRoute.querySelector('button[aria-label="Copiar código"]')).toBeNull();
    expect(ready).toHaveTextContent("Ya puedes recogerlo");
    expect(ready.querySelector('button[aria-label="Copiar código"]')).not.toBeNull();
    expect(pickedUp).toHaveTextContent("Recogido");
    expect(pickedUp.querySelector('button[aria-label="Copiar código"]')).toBeNull();
  });

  it("keeps balance vouchers unchanged and counts both active pickup states", () => {
    renderPage();
    const voucher = cardWith("Vale de 20€");
    expect(voucher).toHaveTextContent("Comercio / punto de recogida");
    expect(voucher).not.toHaveTextContent("De camino");
    expect(text()).toContain("Tienes 3 premios pendientes o listos para recoger.");
    const pendingFilter = Array.from(document.querySelectorAll("button")).find(button => button.textContent === "Pendiente");
    if (!pendingFilter) throw new Error("Missing pending filter");
    click(pendingFilter);
    expect(cards()).toHaveLength(3);
    expect(text()).toContain("Recogida en Cal Sastre");
    expect(text()).not.toContain("Recogida en Llibreria Lola");
  });
});
