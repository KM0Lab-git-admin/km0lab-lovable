import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import Login from "@/pages/Login";
import Profile from "@/pages/Profile";
import { useAppStore } from "@/stores/useAppStore";
import { resolveAccessDoors } from "@/hooks/use-access-doors";
import { LEGAL_ROUTES } from "@/data/legalRoutes";
import { requestOtp } from "@/services/accessApi";

vi.mock("@/services/accessApi", () => ({ requestOtp: vi.fn(), verifyOtp: vi.fn() }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const mounted: { root: Root; container: HTMLDivElement }[] = [];
const norm = (v: string | null) => (v ?? "").replace(/\s+/g, " ").trim();
const buttons = (name?: string) => Array.from(document.querySelectorAll<HTMLButtonElement>("button"))
  .filter((b) => !name || norm(b.getAttribute("aria-label") ?? b.textContent) === name);
const button = (name: string) => {
  const hit = buttons(name)[0];
  if (!hit) throw new Error(`No button ${name}: ${norm(document.body.textContent)}`);
  return hit;
};
const text = () => norm(document.body.textContent);
const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const settle = async (ms = 500) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
async function until(check: () => boolean) {
  for (let i = 0; i < 60; i += 1) { if (check()) return; await settle(25); }
  throw new Error(`Condition not met: ${text()}`);
}

const LocationProbe = () => {
  const location = useLocation();
  return <><output data-testid="location">{location.pathname + location.search}</output><output data-testid="navigation-state">{JSON.stringify(location.state)}</output></>;
};
const renderAt = (path: string, element: ReactNode, routePath: string) => {
  window.history.replaceState({}, "", path);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  act(() => root.render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/previous", path]} initialIndex={1}>
        <Routes>
          <Route path={routePath} element={element} />
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  ));
};
const probe = () => document.querySelector('[data-testid="location"]')?.textContent ?? null;
const checkbox = () => document.querySelector<HTMLElement>('[role="checkbox"]') as HTMLElement;
const providerOrder = () => Array.from(document.querySelectorAll("[data-provider]")).map((el) => el.getAttribute("data-provider"));

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ lang: "es", session: null });
  vi.mocked(requestOtp).mockImplementation(async (email, metadata) => {
    const state = new URLSearchParams(window.location.search).get("state");
    if (state === "pilot-full") return { error: { message: "Pilot full", code: "pilot_full" as const } };
    if (state === "ip-limited") return { error: { message: "Too many attempts", code: "ip_limited" as const } };
    if (state === "send-failed") return { error: { message: "Send failed", code: "send_failed" as const } };
    if (state === "offline") return { error: { message: "Offline", code: "offline" as const } };
    useAppStore.getState().setPendingOtp({ email: email.trim(), ...metadata });
    return { error: null };
  });
});
afterEach(() => {
  for (const { root, container } of mounted.splice(0)) { act(() => root.unmount()); container.remove(); }
  window.history.replaceState({}, "", "/");
  vi.restoreAllMocks();
});

describe("which doors are offered", () => {
  it("defaults to email only", () => expect(resolveAccessDoors("")).toEqual([]));
  it("iPhone also defaults to email only", () => expect(resolveAccessDoors("?platform=iphone")).toEqual([]));
  it("android and web also default to email only", () => {
    expect(resolveAccessDoors("?platform=android")).toEqual([]);
    expect(resolveAccessDoors("?platform=web")).toEqual([]);
  });
  it("an explicit subset keeps its order", () => expect(resolveAccessDoors("?providers=apple,google")).toEqual(["apple", "google"]));

  it("the screen paints the hook order and hides the divider with zero networks", () => {
    renderAt("/login?providers=apple,google", <Login />, "/login");
    expect(providerOrder()).toEqual(["apple", "google"]);
    expect(button("Continuar con Apple")).toBeTruthy();
    expect(text()).not.toMatch(/próximamente/);
  });
  it("a network door shows only its brand mark and keeps the accessible name", () => {
    renderAt("/login?providers=google,facebook,apple", <Login />, "/login");
    const marks = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-provider]"));
    expect(marks.map((m) => m.getAttribute("data-provider"))).toEqual(["google", "facebook", "apple"]);
    for (const mark of marks) {
      expect(norm(mark.textContent)).toBe("");
      expect(mark.getAttribute("aria-label")).toMatch(/^Continuar con (Google|Facebook|Apple)$/);
    }
  });
  it("zero networks: only email, no divider, no social data line", () => {
    renderAt("/login", <Login />, "/login");
    expect(providerOrder()).toEqual([]);
    expect(button("Continuar con el correo")).toBeTruthy();
    expect(text()).not.toContain("Si entras con una red social");
    expect(Array.from(document.querySelectorAll("span")).some((s) => norm(s.textContent) === "o")).toBe(false);
  });
});

describe("consent box", () => {
  it("starts unchecked, blocks every door with an error and lets through once checked", async () => {
    renderAt("/login?providers=google,facebook,apple", <Login />, "/login");
    expect(checkbox().getAttribute("aria-checked")).toBe("false");
    click(button("Continuar con el correo"));
    expect(text()).toContain("Tienes que aceptar las condiciones para continuar.");
    expect(document.querySelector('input[type="email"]')).toBeNull();
    click(button("Continuar con Google"));
    expect(providerOrder()).toEqual(["google", "facebook", "apple"]);
    click(checkbox());
    click(button("Continuar con el correo"));
    expect(document.querySelector('input[type="email"]')).not.toBeNull();
  });
  it("legal links come from LEGAL_ROUTES and stay inside the App", () => {
    renderAt("/login", <Login />, "/login");
    const hrefs = Array.from(document.querySelectorAll("a")).map((a) => [a.getAttribute("href"), a.getAttribute("target"), a.getAttribute("rel")]);
    expect(hrefs).toEqual([[LEGAL_ROUTES.terms, null, null], [LEGAL_ROUTES.privacy, null, null]]);
  });
});

describe("social door states, identical for the three networks", () => {
  const press = async (query: string, provider: string) => {
    const params = new URLSearchParams(query);
    params.set("providers", "google,facebook,apple");
    renderAt(`/login?${params.toString()}`, <Login />, "/login");
    click(checkbox());
    click(button(`Continuar con ${provider}`));
  };
  it.each(["Google", "Facebook", "Apple"])("%s: loading shows a busy button and disables the others", async (network) => {
    await press("?social=loading", network);
    await until(() => button(`Continuar con ${network}`).getAttribute("aria-busy") === "true");
    expect(buttons().filter((b) => b.dataset.provider && b.disabled).length).toBe(3);
  });
  it.each(["Google", "Facebook", "Apple"])("%s: cancelled returns to normal without a message", async (network) => {
    await press("?social=cancelled", network);
    await settle();
    expect(document.querySelector('[role="alert"]')).toBeNull();
    expect(button(`Continuar con ${network}`).disabled).toBe(false);
  });
  it.each(["Google", "Facebook", "Apple"])("%s: failure names the network", async (network) => {
    await press("?social=failed", network);
    await until(() => text().includes(`No hemos podido entrar con ${network}. Prueba con otra forma.`));
  });
  it.each(["Google", "Facebook", "Apple"])("%s: offline", async (network) => {
    await press("?social=offline", network);
    await until(() => text().includes("Sin conexión. Comprueba tu red e inténtalo de nuevo."));
  });
  it.each(["Google", "Facebook", "Apple"])("%s: no email offers the email step", async (network) => {
    await press("?social=no-email", network);
    await until(() => document.querySelector('input[type="email"]') !== null);
    expect(document.querySelector('[role="alert"]')).toBeNull();
    expect(document.querySelector('[role="checkbox"]')).toBeNull();
    const input = document.querySelector<HTMLInputElement>('input[type="email"]');
    if (!input) throw new Error("Missing email field");
    act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "last-step@example.test"); input.dispatchEvent(new Event("input", { bubbles: true })); });
    click(button("Continuar")); await until(() => probe() === "/check-email");
    expect(useAppStore.getState().pendingOtp?.email).toBe("last-step@example.test");
  });
  it("success enters the app at /home?welcome=1", async () => {
    await press("", "Google");
    await until(() => probe() === "/home?welcome=1");
    expect(useAppStore.getState().session?.user.email).toBe("vei.google@example.test");
  });
  it("Facebook requests email normally, retaining invitation and consent on Back", async () => {
    await press("?ref=FRIEND-8", "Facebook");
    await until(() => document.querySelector('input[type="email"]') !== null);
    expect(useAppStore.getState().session).toBeNull();
    expect(document.querySelector('[role="alert"]')).toBeNull();
    click(button("Volver"));
    expect(checkbox().getAttribute("aria-checked")).toBe("true");
    expect(text()).toContain("Invitación aplicada");
  });
  it("the URL invitation travels with the network without any field", async () => {
    renderAt("/login?ref=km0-abc&providers=google,facebook,apple", <Login />, "/login");
    click(checkbox());
    expect(document.querySelector('input[type="text"]')).toBeNull();
    click(button("Continuar con Google"));
    await until(() => probe() === "/home?welcome=1");
    const userId = useAppStore.getState().session?.user.id as string;
    expect(JSON.parse(localStorage.getItem(`km0_signin_methods:${userId}`) ?? "{}").referralReference).toBe("km0-abc");
  });
  it("pilot_full on a network shows the shared notice", async () => {
    await press("?state=pilot-full", "Apple");
    await until(() => text().includes("El piloto está completo"));
  });
});

describe("email step", () => {
  const toEmail = (query = "") => {
    renderAt(`/login${query}`, <Login />, "/login");
    click(checkbox());
    click(button("Continuar con el correo"));
  };
  const submitEmail = async (value: string) => {
    const input = document.querySelector<HTMLInputElement>('input[type="email"]') as HTMLInputElement;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    click(button("Continuar"));
  };
  it("rejects an invalid email", async () => {
    toEmail();
    await submitEmail("not-an-email");
    expect(text()).toContain("Este correo no es válido.");
  });
  it("too many attempts offers the active networks", async () => {
    toEmail("?state=ip-limited&providers=google");
    await submitEmail("a@b.es");
    await until(() => text().includes("Demasiados intentos desde esta conexión."));
    expect(providerOrder()).toEqual(["google"]);
  });
  it("send failure", async () => {
    toEmail("?state=send-failed");
    await submitEmail("a@b.es");
    await until(() => text().includes("No hemos podido continuar con el correo."));
  });
  it("does not offer a change-method link in the email step", () => {
    toEmail();
    expect(buttons("Cambiar forma de entrar")).toHaveLength(0);
    expect(document.querySelector('input[type="email"]')).not.toBeNull();
  });
  it("pilot_full on email shows the notice", async () => {
    toEmail("?state=pilot-full");
    await submitEmail("a@b.es");
    await until(() => text().includes("El piloto está completo"));
  });
});

describe("profile sign-in methods", () => {
  const session = { user: { id: "u-methods", email: "maria@example.test" }, createdAt: "2026-05-12T10:00:00.000Z" };
  beforeEach(() => useAppStore.setState({ session }));
  const openProfile = (query = "") => renderAt(`/profile${query}`, <Profile />, "/profile");

  it("shows the email linked since its date, origin email and Add for each explicitly enabled network", async () => {
    openProfile("?providers=google,facebook,apple");
    await until(() => text().includes("Entraste por primera vez con el correo"));
    expect(text()).toContain("m***@example.test");
    expect(text()).toContain("Enlazado el 12/05/2026");
    expect(text()).toContain("Primera vez");
    expect(buttons().filter((b) => b.getAttribute("aria-label")?.startsWith("Añadir ")).length).toBe(3);
    expect(text()).toContain("Ahora solo entras con el correo.");
  });
  it("does not offer social linking by default", async () => {
    openProfile();
    await until(() => text().includes("Entraste por primera vez con el correo"));
    expect(buttons().filter((b) => b.getAttribute("aria-label")?.startsWith("Añadir ")).length).toBe(0);
  });
  it("origin comes from createdWith after a social sign-in", async () => {
    localStorage.setItem("km0_signin_methods:u-methods", JSON.stringify({ createdWith: "google", emailLinkedAt: session.createdAt, providers: [{ provider: "google", linkedAt: session.createdAt }] }));
    openProfile("?providers=google,facebook,apple");
    await until(() => text().includes("Entraste por primera vez con Google"));
    expect(buttons().some((b) => b.getAttribute("aria-label") === "Añadir Google")).toBe(false);
  });
  it("Add opens the sheet and linking marks the row", async () => {
    openProfile("?providers=google,facebook,apple");
    await until(() => buttons("Añadir Apple").length > 0);
    click(button("Añadir Apple"));
    await until(() => text().includes("Enlaza Apple"));
    click(button("Continuar con Apple"));
    await until(() => text().includes("Apple enlazado."));
    await until(() => buttons("Añadir Apple").length === 0);
    expect(buttons("Añadir Apple").length).toBe(0);
  });
  it("conflict", async () => {
    openProfile("?methods=conflict&providers=google,facebook,apple");
    await until(() => buttons("Añadir Google").length > 0);
    click(button("Añadir Google"));
    click(button("Continuar con Google"));
    await until(() => text().includes("Esta cuenta de Google ya entra en otra cuenta."));
  });
  it("error offers a retry", async () => {
    openProfile("?methods=error");
    await until(() => text().includes("No hemos podido cargar las formas de entrar."));
  });
  it("loading", () => {
    openProfile("?methods=loading");
    expect(text()).toContain("Cargando las formas de entrar…");
  });
  it("contact sharing starts off and cannot be switched on without a phone", () => {
    useAppStore.getState().upsertProfile(session.user.id, { phone: null, contact_shared: false });
    openProfile();
    const toggle = document.querySelector<HTMLButtonElement>('[role="switch"]');
    expect(toggle?.disabled).toBe(true);
    expect(toggle?.getAttribute("aria-checked")).toBe("false");
  });
});

describe("global sign-out from Profile", () => {
  const session = { user: { id: "logout-user", email: "logout@example.test" }, createdAt: "2026-11-28T10:22:00Z" };
  const openProfile = (query = "") => { useAppStore.setState({ session }); renderAt(`/profile${query}`, <Profile />, "/profile"); };
  it("confirmation can be cancelled without ending the session", () => {
    openProfile(); click(button("Cerrar sesión en todos mis dispositivos"));
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
    click(button("Cancelar"));
    expect(useAppStore.getState().session).toEqual(session);
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
  });
  it("confirmation shows loading, ends the session, notifies and returns to login", async () => {
    const success = vi.spyOn(toast, "success").mockReturnValue("logout-success");
    openProfile(); click(button("Cerrar sesión en todos mis dispositivos")); click(button("Cerrar todas"));
    expect(buttons("Cerrando sesiones…")).toHaveLength(2);
    expect(buttons("Cerrando sesiones…").every(control => control.disabled)).toBe(true);
    await until(() => probe() === "/login");
    expect(useAppStore.getState().session).toBeNull();
    expect(success).toHaveBeenCalledTimes(1);
  });
  it("failure keeps the session and retry can finish the same operation", async () => {
    const failure = vi.spyOn(toast, "error").mockReturnValue("logout-error");
    openProfile("?state=logout-error"); click(button("Cerrar sesión en todos mis dispositivos")); click(button("Cerrar todas"));
    await until(() => failure.mock.calls.length === 1);
    expect(useAppStore.getState().session).toEqual(session);
    expect(probe()).toBeNull();
    const retry = failure.mock.calls[0]?.[1]?.action;
    if (!retry || typeof retry !== "object" || !("onClick" in retry) || typeof retry.onClick !== "function") throw new Error("Missing retry action");
    window.history.replaceState({}, "", "/profile");
    act(() => { Reflect.apply(retry.onClick, null, []); });
    await until(() => probe() === "/login");
    expect(useAppStore.getState().session).toBeNull();
  });
});

describe("presentation stays rule-free", () => {
  const files = ["src/components/AccessDoorChoice.tsx", "src/components/AccessEmailForm.tsx", "src/components/SocialSignInButton.tsx", "src/components/SignInMethodsSection.tsx", "src/pages/Login.tsx"];
  it.each(files)("%s has no hex, fetch, preview params, legal paths or phone", (file) => {
    const source = readFileSync(file, "utf8");
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bfetch\(/);
    expect(source).not.toMatch(/searchParams\.get\("(social|providers|platform|methods)"\)/);
    expect(source).not.toMatch(/"\/(condicions|privacitat)"/);
    expect(source).not.toMatch(/\b(sms|SMS|phone)\b/);
  });
});
