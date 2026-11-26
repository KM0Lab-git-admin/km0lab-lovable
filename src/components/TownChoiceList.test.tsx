import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import TownChoiceList from "@/components/TownChoiceList";
import type { TownChoice } from "@/types/territory";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const container = document.createElement("div");
let root = createRoot(container);
afterEach(() => { act(() => root.unmount()); root = createRoot(container); });
const choices: TownChoice[] = [{ id: "m", name: "Baix Montseny", artUrl: null, towns: [{ id: "b", name: "Breda", postalCodes: ["17400"], artUrl: null }, { id: "h", name: "Hostalric", postalCodes: ["17450"], artUrl: null }] }];
const render = (props: Partial<Parameters<typeof TownChoiceList>[0]>) => act(() => root.render(
  <TownChoiceList choices={[]} loading={false} error={null} selectedId={null} onSelect={vi.fn()} onRetry={vi.fn()} onBack={vi.fn()} lang="ca" {...props} />));

describe("TownChoiceList", () => {
  it("shows three skeleton rows while loading", () => { render({ loading: true }); expect(container.querySelectorAll("[data-testid=town-choice-skeleton]")).toHaveLength(3); });
  it("announces the wait politely while loading", () => { render({ loading: true }); const note = container.querySelector("[aria-live=polite]"); expect(note?.textContent).toBe("Carregant poblacions…"); });
  it("shows empty message with back", () => { const onBack = vi.fn(); render({ onBack }); container.querySelector("button")?.click(); expect(onBack).toHaveBeenCalled(); });
  it("retries from the error state", () => { const onRetry = vi.fn(); render({ error: "x", onRetry }); expect(container.querySelector("[role=alert]")).not.toBeNull(); container.querySelector("button")?.click(); expect(onRetry).toHaveBeenCalled(); });
  it("lists groupings with their town names and no preselection", () => {
    const onSelect = vi.fn(); render({ choices, onSelect });
    const radio = container.querySelector("[role=radio]");
    expect(radio?.getAttribute("aria-checked")).toBe("false");
    expect(radio?.textContent).toContain("Breda, Hostalric");
    act(() => (radio as HTMLButtonElement).click());
    expect(onSelect).toHaveBeenCalledWith(choices[0]);
  });
});
