import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { usePointsActions } from "@/hooks/use-points-actions";
import { useHomeActions } from "@/hooks/use-home-actions";
import { useInviteSummary } from "@/hooks/use-invite-summary";
import { useInvitations } from "@/hooks/use-invitations";
import { useInviteRewards } from "@/hooks/use-invite-rewards";
import { usePointsConfig } from "@/hooks/use-points-config";
import type { PointAction, PointsHistorySummary, PointsTxType } from "@/types/points";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const mounts: { root: Root; container: HTMLDivElement }[] = [];
afterEach(() => {
  for (const { root, container } of mounts.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
});

function renderHook<T>(hook: () => T, options?: { wrapper: (props: { children: ReactNode }) => ReactNode }) {
  let current: T | undefined;
  function Probe() { current = hook(); return null; }
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounts.push({ root, container });
  const Wrapper = options?.wrapper;
  act(() => root.render(Wrapper ? <Wrapper><Probe /></Wrapper> : <Probe />));
  return { result: { get current(): T {
    if (current === undefined) throw new Error("Hook has not rendered");
    return current;
  } } };
}

async function waitFor(assertion: () => void) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try { assertion(); return; } catch (error) {
      if (attempt === 29) throw error;
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
    }
  }
}

function wrapperFor(path = "/my-invitations") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}>{children}</MemoryRouter></QueryClientProvider>;
  };
}

describe("points and invitations data seams", () => {
  it("offers only the three pilot actions through reload", async () => {
    const { result } = renderHook(usePointsActions, { wrapper: wrapperFor() });
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
    expect(result.current.actions.map(action => action.apiType)).toEqual(["signup", "scan", "invite_friend"]);
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.actions).toHaveLength(3));
  });

  it("exposes the same three actions to Home", () => {
    const { result } = renderHook(useHomeActions);
    expect(result.current.actions.map(action => action.id)).toEqual(["signup", "scan", "invite_friend"]);
    expect(result.current).toMatchObject({ loading: false, error: null });
  });

  it("uses the pilot signup and scan rewards without birthday", () => {
    const { result } = renderHook(usePointsConfig);
    expect(result.current).toEqual({ signup: 50, scan: 100 });
  });

  it("gives 50 points per friend with a default limit of 3", () => {
    const { result } = renderHook(useInviteRewards, { wrapper: wrapperFor("/invite") });
    expect(result.current).toEqual({ person: 50, friendLimit: 3 });
  });

  it.each([["3", 3], ["1", 1], ["0", 0]])("lets the preview force friendLimit=%s", (limit, expected) => {
    const { result } = renderHook(useInviteRewards, { wrapper: wrapperFor(`/invite?limit=${limit}`) });
    expect(result.current.friendLimit).toBe(expected);
  });

  it("ignores unsupported preview limits", () => {
    const { result } = renderHook(useInviteRewards, { wrapper: wrapperFor("/invite?limit=7") });
    expect(result.current.friendLimit).toBe(3);
  });

  it("returns the same default summary for Home and invitation tracking: 1 completed friend and 1 in progress", async () => {
    const compact = renderHook(useInviteSummary, { wrapper: wrapperFor() });
    const { result } = renderHook(useInvitations, { wrapper: wrapperFor() });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.records.map(record => record.status)).toEqual(["granted", "started"]);
    expect(result.current.records.every(record => record.kind === "person")).toBe(true);
    expect(result.current.summary).toEqual(compact.result.current.summary);
    expect(result.current.summary).toEqual({ personsRegistered: 1, pointsEarned: 50, pointsPending: 0, friendLimit: 3 });
  });

  it("carries the friend limit into the summary", async () => {
    const { result } = renderHook(useInvitations, { wrapper: wrapperFor("/my-invitations?limit=0") });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.summary.friendLimit).toBe(0);
  });

  it("keeps pending friend points out of earned points", async () => {
    const { result } = renderHook(useInvitations, { wrapper: wrapperFor("/my-invitations?state=pending") });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.records[0].status).toBe("pending");
    expect(result.current.summary).toEqual({ personsRegistered: 1, pointsEarned: 0, pointsPending: 50, friendLimit: 3 });
  });

  it("resolves the empty preview in the hook", async () => {
    const { result } = renderHook(useInvitations, { wrapper: wrapperFor("/my-invitations?state=empty") });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.records).toEqual([]);
    expect(result.current.summary).toEqual({ personsRegistered: 0, pointsEarned: 0, pointsPending: 0, friendLimit: 3 });
  });

  it("recovers the error preview through reload without a screen-owned override", async () => {
    const { result } = renderHook(useInvitations, { wrapper: wrapperFor("/my-invitations?state=error&from=home") });
    expect(result.current.error).toBe("FORCED_ERROR");
    expect(result.current.loading).toBe(false);
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.records).toHaveLength(2));
    expect(result.current.error).toBeNull();
  });

  it("keeps the forced loading preview until reloaded", async () => {
    const { result } = renderHook(useInvitations, { wrapper: wrapperFor("/my-invitations?state=loading") });
    expect(result.current.loading).toBe(true);
    expect(result.current.records).toEqual([]);
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.records).toHaveLength(2);
  });

  it("allows production action identifiers, optional fields and invitation transaction types", () => {
    const { result } = renderHook(useHomeActions);
    const base = result.current.actions[0];
    if (!base) throw new Error("Missing action fixture");
    const action: PointAction = { ...base, id: "municipal-action-42", apiType: "invite_friend", icon: "share", title: "API title", description: "API description", earnedPoints: 0 };
    expect(action.earnedPoints ?? action.points).toBe(0);
    const types: PointsTxType[] = ["invite_person", "invite_business"];
    const summary: PointsHistorySummary = { balance: 100, earnedTotal: 120, spentTotal: 20, items: types.map((type, index) => ({ id: String(index), type, conceptKey: "points.history.type.invitation", date: new Date().toISOString(), points: 100 })) };
    expect(summary.items.map(item => item.type)).toEqual(types);
  });
});