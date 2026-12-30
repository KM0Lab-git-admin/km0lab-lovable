import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loginWithProvider, verifyOtp } from "@/services/access";
import { useAppStore } from "@/stores/useAppStore";

const verifyResponse = (email: string) => ({
  access_token: "test-access-token",
  user: { id: `api-${email}`, email, name: "Aina", points: 125 },
  points_awarded: 50,
});

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/login");
  useAppStore.setState({ session: null, profiles: {}, pendingOtp: null, postalCode: "08380", town: "Malgrat de Mar", isShowcase: false });
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}")) as { email?: string; code?: string };
    if (String(input).includes("/verify-otp")) {
      if (body.code === "000000") return new Response(JSON.stringify({ error: "invalid" }), { status: 400 });
      return new Response(JSON.stringify(verifyResponse(body.email ?? "unknown@example.test")), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("registration welcome", () => {
  it("uses the API session values and points_awarded for a first Malgrat registration", async () => {
    const result = await verifyOtp("welcome@example.test", "123456");
    expect(result.registrationWelcome).toBe(true);
    expect(result.pointsAwarded).toBe(50);
    expect(useAppStore.getState().session).toMatchObject({
      accessToken: "test-access-token",
      pointsAwarded: 50,
      user: { email: "welcome@example.test", name: "Aina", points: 125 },
    });
    expect((await verifyOtp("welcome@example.test", "123456")).registrationWelcome).toBe(false);
  });

  it.each(["google", "apple"] as const)("keeps the social %s welcome behavior", async provider => {
    expect((await loginWithProvider(provider)).registrationWelcome).toBe(true);
    expect((await loginWithProvider(provider)).registrationWelcome).toBe(false);
  });

  it("does not show the Malgrat welcome in another town", async () => {
    useAppStore.setState({ postalCode: "17400" });
    expect((await loginWithProvider("google")).registrationWelcome).toBe(false);
    expect((await verifyOtp("other@example.test", "123456")).registrationWelcome).toBe(false);
  });

  it("ignores an abandoned email request from another town during social registration", async () => {
    const { requestOtp } = await import("@/services/access");
    await requestOtp("abandoned@example.test", { postal_code: "08380" });
    useAppStore.setState({ postalCode: "17300", town: "Blanes" });
    expect((await loginWithProvider("google")).registrationWelcome).toBe(false);
    await requestOtp("another@example.test", { postal_code: "17300" });
    useAppStore.setState({ postalCode: "08380", town: "Malgrat de Mar" });
    expect((await loginWithProvider("apple")).registrationWelcome).toBe(true);
  });

  it("keeps showcase accounts out of the real-town welcome", async () => {
    useAppStore.setState({ isShowcase: true });
    expect((await loginWithProvider("google")).registrationWelcome).toBe(false);
    expect((await verifyOtp("demo@example.test", "123456")).registrationWelcome).toBe(false);
  });

  it("returns the existing invalid-code error without creating a session", async () => {
    expect((await verifyOtp("invalid@example.test", "000000")).error?.code).toBe("invalid_code");
    expect(useAppStore.getState().session).toBeNull();
  });
});
