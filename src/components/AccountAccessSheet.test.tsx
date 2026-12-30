import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
const mounted: { root: Root; container: HTMLDivElement }[] = [];
const render = (node: ReactNode) => {
  const container = document.createElement("div"); document.body.append(container);
  const root = createRoot(container); mounted.push({ root, container }); act(() => root.render(node));
};
const cleanup = () => { for (const { root, container } of mounted.splice(0)) { act(() => root.unmount()); container.remove(); } };
const nameOf = (element: Element) => element.getAttribute("aria-label") ?? element.textContent?.trim();
const getByRole = (role: string, options?: { name: string }): HTMLElement => {
  const selector = role === "button" ? "button" : `[role="${role}"]`;
  const element = [...document.querySelectorAll<HTMLElement>(selector)].find(element => !options || nameOf(element) === options.name);
  if (!element) throw new Error(`Missing ${role}: ${options?.name}`); return element;
};
const screen = {
  getByRole,
  queryByRole: (role: string) => document.querySelector(`[role="${role}"]`),
  getByTestId: (id: string) => { const el = document.querySelector<HTMLElement>(`[data-testid="${id}"]`); if (!el) throw new Error(id); return el; },
  getByLabelText: (label: string): HTMLInputElement => {
    const tag = [...document.querySelectorAll("label")].find(element => element.textContent?.trim() === label);
    const input = tag ? document.getElementById(tag.htmlFor) : null;
    if (!(input instanceof HTMLInputElement)) throw new Error(label); return input;
  },
  findByRole: (role: string, options?: { name: string }) => waitFor(() => getByRole(role, options)),
};
async function waitFor<T>(read: () => T): Promise<T> {
  for (let i = 0; ; i++) { try { return read(); } catch (error) { if (i > 80) throw error; await act(async () => { await new Promise(resolve => setTimeout(resolve, 25)); }); } }
}
const fireEvent = {
  click: (element: HTMLElement) => act(() => element.click()),
  change: (element: HTMLInputElement, value: { target: { value: string } }) => act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(element, value.target.value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }),
};
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AccountAccessFlow from "@/components/AccountAccessFlow";
import { useAppStore } from "@/stores/useAppStore";
import { requestOtp } from "@/services/accessApi";

vi.mock("@/services/accessApi", () => ({ requestOtp: vi.fn(), verifyOtp: vi.fn() }));

const LocationProbe = () => {
  const location = useLocation();
  return <><output data-testid="destination">{location.pathname}</output><output data-testid="navigation-state">{JSON.stringify(location.state)}</output></>;
};
const openSheet = (params = "") => {
  const path = `/home?access=profile${params}`;
  window.history.replaceState({}, "", path);
  render(<MemoryRouter initialEntries={[path]}><AccountAccessFlow isAuthed={false} container={null}>{() => <LocationProbe />}</AccountAccessFlow></MemoryRouter>);
};
const accept = () => fireEvent.click(screen.getByRole("checkbox"));
const providerButton = (network: string) => screen.getByRole("button", { name: `Continuar con ${network}` });

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ session: null, lang: "es", profiles: {}, postalCode: "17400", town: "Breda" });
  vi.mocked(requestOtp).mockImplementation(async (email, metadata) => {
    useAppStore.getState().setPendingOtp({ email: email.trim(), ...metadata });
    return { error: null };
  });
});
afterEach(() => { cleanup(); window.history.replaceState({}, "", "/"); });

describe("shared account access consent and destinations", () => {
  it("blocks both email and a network until the single consent is accepted", async () => {
    openSheet("&providers=google,facebook,apple");
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "sheet@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    fireEvent.click(providerButton("Google"));
    expect(screen.getByTestId("destination").textContent).toBe("/home");
    expect(useAppStore.getState().pendingOtp).toBeNull();
    expect(useAppStore.getState().session).toBeNull();
    accept();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() => expect(screen.getByTestId("destination").textContent).toBe("/check-email"));
    expect(useAppStore.getState().pendingOtp?.email).toBe("sheet@example.test");
  });
  it("network success enters the originally requested profile destination", async () => {
    openSheet("&providers=google,facebook,apple"); accept(); fireEvent.click(providerButton("Apple"));
    await waitFor(() => expect(screen.getByTestId("destination").textContent).toBe("/profile"));
    expect(useAppStore.getState().session?.user.email).toBe("vei.apple@example.test");
  });
  it("the URL invitation is attributed to the network sign-up", async () => {
    openSheet("&ref=URL-1&providers=google,facebook,apple"); accept();
    fireEvent.click(providerButton("Google"));
    await waitFor(() => expect(useAppStore.getState().session).not.toBeNull());
    const id = useAppStore.getState().session?.user.id;
    expect(JSON.parse(localStorage.getItem(`km0_signin_methods:${id}`) ?? "{}").referralReference).toBe("URL-1");
  });
});

describe("email-only account sheet", () => {
  it("hides social doors and the invitation field by default", () => {
    openSheet();
    expect(document.querySelectorAll("button[data-provider]")).toHaveLength(0);
    expect(document.querySelector('input[type="text"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Continuar" })).toBeTruthy();
  });
  it("keeps the URL invitation on email sign-up without showing it", async () => {
    openSheet("&ref=URL-EMAIL");
    accept();
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "email-ref@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() => expect(screen.getByTestId("destination").textContent).toBe("/check-email"));
    expect(JSON.parse(screen.getByTestId("navigation-state").textContent ?? "{}").referralReference).toBe("URL-EMAIL");
  });
});

describe("shared account sheet network states", () => {
  it.each(["Google", "Facebook", "Apple"])("%s cancellation leaves the page and account unchanged", async network => {
    openSheet("&social=cancelled&providers=google,facebook,apple"); accept(); fireEvent.click(providerButton(network));
    await waitFor(() => expect(providerButton(network)).not.toBeDisabled());
    expect(screen.getByTestId("destination").textContent).toBe("/home");
    expect(useAppStore.getState().session).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it.each(["failed", "offline"])("%s never creates a session and offers recovery", async state => {
    openSheet(`&social=${state}&providers=google,facebook,apple`); accept(); fireEvent.click(providerButton("Google"));
    await screen.findByRole("alert");
    expect(useAppStore.getState().session).toBeNull();
    expect(providerButton("Google")).not.toBeDisabled();
  });
  it.each(["Google", "Facebook", "Apple"])("%s missing email continues to OTP without repeating consent", async network => {
    openSheet("&social=no-email&ref=FRIEND-9&providers=google,facebook,apple"); accept(); fireEvent.click(providerButton(network));
    await waitFor(() => expect(document.querySelectorAll('button[data-provider]').length).toBe(0));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(useAppStore.getState().session).toBeNull();
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "last-step@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() => expect(screen.getByTestId("destination").textContent).toBe("/check-email"));
    expect(useAppStore.getState().pendingOtp?.email).toBe("last-step@example.test");
    expect(JSON.parse(screen.getByTestId("navigation-state").textContent ?? "{}")).toEqual({ email: "last-step@example.test", mode: "signup", returnTo: "/profile", referralReference: "FRIEND-9" });
  });
  it("Facebook requests email by default and Back preserves the accepted consent", async () => {
    openSheet("&providers=google,facebook,apple"); accept(); fireEvent.click(providerButton("Facebook"));
    await waitFor(() => expect(document.querySelectorAll('button[data-provider]').length).toBe(0));
    expect(useAppStore.getState().session).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe("true");
  });
  it("pilot full does not create an account", async () => {
    openSheet("&state=pilot-full&providers=google,facebook,apple"); accept(); fireEvent.click(providerButton("Apple"));
    await screen.findByRole("button", { name: "Explorar la App" });
    expect(useAppStore.getState().session).toBeNull();
    expect(screen.getByTestId("destination").textContent).toBe("/home");
  });
  it("loading disables all doors until the pending operation ends", () => {
    openSheet("&social=loading&providers=google,facebook,apple"); accept(); fireEvent.click(providerButton("Google"));
    expect(providerButton("Google")).toBeDisabled();
    expect(providerButton("Facebook")).toBeDisabled();
    expect(providerButton("Apple")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
  });
});
