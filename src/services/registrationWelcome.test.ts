import { beforeEach, describe, expect, it } from "vitest";
import { loginWithProvider, requestOtp, verifyOtp } from "@/services/access";
import { useAppStore } from "@/stores/useAppStore";

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/login");
  useAppStore.setState({ session: null, profiles: {}, pendingOtp: null, postalCode: "08380", town: "Malgrat de Mar", isShowcase: false });
});

describe("Malgrat registration welcome", () => {
  it("welcomes the first email registration, not a returning sign-in", async () => {
    await requestOtp("welcome@example.test", { postal_code: "08380" });
    expect((await verifyOtp("welcome@example.test", "123456")).registrationWelcome).toBe(true);
    useAppStore.getState().signOut();
    expect((await verifyOtp("welcome@example.test", "123456")).registrationWelcome).toBe(false);
  });
  it.each(["google", "apple"] as const)("welcomes first %s registration only", async provider => {
    expect((await loginWithProvider(provider)).registrationWelcome).toBe(true);
    useAppStore.getState().signOut();
    expect((await loginWithProvider(provider)).registrationWelcome).toBe(false);
  });
  it("never welcomes another town", async () => {
    useAppStore.setState({ postalCode: "17300", town: "Blanes" });
    expect((await loginWithProvider("google")).registrationWelcome).toBe(false);
    await requestOtp("other@example.test", { postal_code: "17300" });
    expect((await verifyOtp("other@example.test", "123456")).registrationWelcome).toBe(false);
  });
  it("social registration ignores an abandoned email request from another town", async () => {
    await requestOtp("abandoned@example.test", { postal_code: "08380" });
    useAppStore.setState({ postalCode: "17300", town: "Blanes" });
    expect((await loginWithProvider("google")).registrationWelcome).toBe(false);
    await requestOtp("another@example.test", { postal_code: "17300" });
    useAppStore.setState({ postalCode: "08380", town: "Malgrat de Mar" });
    expect((await loginWithProvider("apple")).registrationWelcome).toBe(true);
  });
  it("never welcomes a showcase account or an unsuccessful verification", async () => {
    useAppStore.setState({ isShowcase: true });
    expect((await loginWithProvider("google")).registrationWelcome).toBe(false);
    expect((await verifyOtp("invalid@example.test", "000000")).registrationWelcome).toBeUndefined();
  });
});