import { afterEach, describe, expect, it } from "vitest";
import { updateProfile } from "@/services/profile";
import { useAppStore } from "@/stores/useAppStore";

afterEach(() => useAppStore.setState({ profiles: {}, session: null }));
describe("neutral profile seam", () => {
  it("updates only the local profile without changing the reference town", async () => {
    useAppStore.setState({ postalCode: "17400", town: "Breda" });
    const result = await updateProfile("profile-test", { first_name: "Anna" });
    expect(result.error).toBeNull();
    expect(useAppStore.getState().profiles["profile-test"]?.first_name).toBe("Anna");
    expect(useAppStore.getState().postalCode).toBe("17400");
  });
  it("defaults to not sharing contact details", async () => {
    await updateProfile("consent-default", { phone: "+34600111222" });
    expect(useAppStore.getState().profiles["consent-default"]?.contact_shared).toBe(false);
  });
  it("saves and reloads the explicit contact-sharing choice", async () => {
    await updateProfile("consent-save", { phone: "+34600111222", contact_shared: true });
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().profiles["consent-save"]?.contact_shared).toBe(true);
    await updateProfile("consent-save", { contact_shared: false });
    expect(useAppStore.getState().profiles["consent-save"]?.contact_shared).toBe(false);
  });
  it("cannot share a missing phone number", async () => {
    await updateProfile("consent-empty", { phone: null, contact_shared: true });
    expect(useAppStore.getState().profiles["consent-empty"]?.contact_shared).toBe(false);
  });
});