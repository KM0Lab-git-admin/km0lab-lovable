import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { useTownChoiceAccess } from "@/hooks/use-town-choice-access";
import { useAppStore } from "@/stores/useAppStore";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
beforeEach(() => { localStorage.clear(); useAppStore.setState({ session: null }); });
const blockedWrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={["/postal-code?state=real-town-account"]}>{children}</MemoryRouter>;
const normalWrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={["/postal-code"]}>{children}</MemoryRouter>;

function mountAccess(Wrapper: typeof normalWrapper) {
  let current: ReturnType<typeof useTownChoiceAccess> | null = null;
  const Probe = () => { current = useTownChoiceAccess(); return null; };
  const root = createRoot(document.createElement("div"));
  act(() => root.render(<Wrapper><Probe /></Wrapper>));
  return {
    read: () => { if (!current) throw new Error("Hook did not mount"); return current; },
    unmount: () => act(() => root.unmount()),
  };
}

describe("town choice access", () => {
  it("blocks the real-town preview immediately with the account's town", () => {
    const hook = mountAccess(blockedWrapper);
    expect(hook.read().blocked).toBe(true);
    expect(hook.read().accountTown).toBe("Malgrat de Mar");
    hook.unmount();
  });
  it("sign-out clears the local session and unblocks the same mounted flow", async () => {
    useAppStore.setState({ session: { user: { id: "town-account", email: "town@example.test" }, createdAt: "2026-11-28T17:21:00Z" } });
    const hook = mountAccess(blockedWrapper);
    await act(async () => { await hook.read().signOut(); });
    expect(hook.read().blocked).toBe(false);
    expect(hook.read().accountTown).toBeNull();
    expect(useAppStore.getState().session).toBeNull();
    hook.unmount();
  });
  it("leaves normal access unblocked", () => {
    const hook = mountAccess(normalWrapper);
    expect(hook.read().blocked).toBe(false);
    expect(hook.read().accountTown).toBeNull();
    hook.unmount();
  });
});