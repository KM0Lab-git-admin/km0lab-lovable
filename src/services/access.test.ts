import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loginWithProvider, logoutEverywhere } from "@/services/access";
import { useAppStore } from "@/stores/useAppStore";

const session = { user: { id: "access-test", email: "access@example.test" }, createdAt: "2026-11-28T10:22:00Z" };
beforeEach(() => { localStorage.clear(); window.history.replaceState({}, "", "/login"); useAppStore.setState({ session: null }); });
afterEach(() => window.history.replaceState({}, "", "/"));

describe("verified-email access policy", () => {
  it("Facebook always requests a verified email before creating a session", async () => {
    expect((await loginWithProvider("facebook")).error?.code).toBe("email_missing");
    expect(useAppStore.getState().session).toBeNull();
  });
  it.each(["google", "apple"] as const)("%s signs in directly by default", async provider => {
    expect((await loginWithProvider(provider)).error).toBeNull();
    expect(useAppStore.getState().session?.user.email).toBe(`vei.${provider}@example.test`);
  });
  it.each(["google", "facebook", "apple"] as const)("no-email forces %s to request email without a session", async provider => {
    window.history.replaceState({}, "", "/login?social=no-email");
    expect((await loginWithProvider(provider)).error?.code).toBe("email_missing");
    expect(useAppStore.getState().session).toBeNull();
  });
});

describe("global prototype sign-out", () => {
  it("clears the current session on success", async () => {
    useAppStore.setState({ session });
    expect(await logoutEverywhere()).toEqual({ error: null });
    expect(useAppStore.getState().session).toBeNull();
  });
  it("logout-error preserves the session", async () => {
    useAppStore.setState({ session }); window.history.replaceState({}, "", "/profile?state=logout-error");
    expect((await logoutEverywhere()).error).not.toBeNull();
    expect(useAppStore.getState().session).toEqual(session);
  });
});