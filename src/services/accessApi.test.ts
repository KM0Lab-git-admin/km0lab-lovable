import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestOtp, verifyOtp } from "@/services/accessApi";
import { useAppStore } from "@/stores/useAppStore";

const payloadOf = (init?: RequestInit): Record<string, string> =>
  JSON.parse(String(init?.body ?? "{}")) as Record<string, string>;

const mockFetch = (implementation: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) => {
  const fetchMock = vi.fn(implementation);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/login");
  useAppStore.setState({ session: null, profiles: {}, pendingOtp: null, postalCode: "08380", town: "Malgrat de Mar", lang: "ca", isShowcase: false });
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("UAT email OTP", () => {
  it("posts the request payload and remembers the silent URL invitation", async () => {
    window.history.replaceState({}, "", "/login?ref=INVITE-1");
    const fetchMock = mockFetch(async () => new Response("{}", { status: 200 }));
    expect((await requestOtp("  vecina@example.test ", { postal_code: "08380", town: "Malgrat de Mar" })).error).toBeNull();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/api/v1/auth/request-otp");
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe("POST");
    expect(payloadOf(fetchMock.mock.calls[0]?.[1])).toEqual({
      email: "vecina@example.test", lang: "ca", postal_code: "08380", terms_version: "2", invite_code: "INVITE-1",
    });
    expect(useAppStore.getState().pendingOtp).toMatchObject({ email: "vecina@example.test", invite_code: "INVITE-1" });
  });

  it("omits invite_code when the URL has no ref", async () => {
    const fetchMock = mockFetch(async () => new Response("{}", { status: 200 }));
    await requestOtp("vecina@example.test");
    expect(payloadOf(fetchMock.mock.calls[0]?.[1])).not.toHaveProperty("invite_code");
  });

  it.each([
    ["pilot-full", "pilot_full"], ["ip-limited", "ip_limited"], ["send-failed", "send_failed"], ["offline", "offline"],
  ] as const)("answers preview state %s before calling the API", async (state, code) => {
    window.history.replaceState({}, "", `/login?state=${state}`);
    const fetchMock = mockFetch(async () => new Response("{}", { status: 200 }));
    expect((await requestOtp("vecina@example.test")).error?.code).toBe(code);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [409, "pilot_full"], [429, "ip_limited"], [500, "send_failed"],
  ] as const)("maps request status %s", async (status, code) => {
    mockFetch(async () => new Response("{}", { status }));
    expect((await requestOtp("vecina@example.test")).error?.code).toBe(code);
  });

  it("maps a 400 verify response to an invalid or expired code", async () => {
    mockFetch(async () => new Response(JSON.stringify({ error: "invalid" }), { status: 400 }));
    expect((await verifyOtp("vecina@example.test", "123456")).error?.code).toBe("invalid_code");
    expect(useAppStore.getState().session).toBeNull();
  });

  it("verifies with the same invitation and stores token, user and welcome points", async () => {
    window.history.replaceState({}, "", "/login?ref=INVITE-1");
    const fetchMock = mockFetch(async (input) => {
      if (String(input).includes("/request-otp")) return new Response("{}", { status: 200 });
      return new Response(JSON.stringify({
        access_token: "token-1",
        user: { id: "user-1", email: "vecina@example.test", name: "Aina", points: 240 },
        points_awarded: 75,
      }), { status: 200 });
    });
    await requestOtp("vecina@example.test");
    const result = await verifyOtp("vecina@example.test", "654321");
    expect(result.error).toBeNull();
    expect(result.pointsAwarded).toBe(75);
    expect(payloadOf(fetchMock.mock.calls[1]?.[1])).toEqual({
      email: "vecina@example.test", code: "654321", postal_code: "08380", terms_version: "2", invite_code: "INVITE-1",
    });
    expect(useAppStore.getState().session).toMatchObject({
      accessToken: "token-1", pointsAwarded: 75,
      user: { id: "user-1", email: "vecina@example.test", name: "Aina", points: 240 },
    });
    expect(useAppStore.getState().pendingOtp).toBeNull();
  });

  it("maps a network failure to offline without creating a session", async () => {
    mockFetch(async () => { throw new TypeError("Network down"); });
    expect((await verifyOtp("vecina@example.test", "123456")).error?.code).toBe("offline");
    expect(useAppStore.getState().session).toBeNull();
  });
});
