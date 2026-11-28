import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "@/App";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { LangProvider } from "@/contexts/LangContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LEGAL_CONDITIONS } from "@/data/legalConditions";
import { LEGAL_PRIVACY } from "@/data/legalPrivacy";
import type { Lang } from "@/lib/i18n";
import { useAppStore } from "@/stores/useAppStore";
import type { LegalDocumentContent } from "@/types/legal";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const mounted: { root: Root; container: HTMLDivElement }[] = [];
const render = (node: ReactNode) => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const entry = { root, container };
  mounted.push(entry);
  act(() => root.render(node));
  return { unmount: () => {
    act(() => root.unmount());
    container.remove();
    mounted.splice(mounted.indexOf(entry), 1);
  } };
};
const cleanup = () => {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
};
const norm = (value: string | null) => (value ?? "").replace(/\s+/g, " ").trim();
const roleSelector = (role: string, level?: number) => {
  if (role === "button") return "button";
  if (role === "link") return "a[href]";
  if (role === "heading") return `h${level ?? 1}`;
  return `[role="${role}"]`;
};
const allByRole = (role: string, options?: { name?: string; level?: number }) => Array.from(document.querySelectorAll<HTMLElement>(roleSelector(role, options?.level)))
  .filter(element => !options?.name || norm(element.getAttribute("aria-label") ?? element.textContent) === options.name);
const byLabel = (label: string): HTMLInputElement => {
  const tag = Array.from(document.querySelectorAll("label")).find(element => norm(element.textContent) === label);
  const input = tag?.htmlFor ? document.getElementById(tag.htmlFor) : tag?.querySelector("input") ?? document.querySelector(`[aria-label="${label}"]`);
  if (!(input instanceof HTMLInputElement)) throw new Error(`Missing label ${label}; labels=${Array.from(document.querySelectorAll("label")).map(element => `${norm(element.textContent)}->${element.htmlFor}`).join("|")}; inputs=${Array.from(document.querySelectorAll("input")).map(element => `${element.id}:${element.name}`).join("|")}`);
  return input;
};
async function waitFor<T>(read: () => T): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try { return read(); } catch (error) {
      if (attempt > 100) throw error;
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 25)); });
    }
  }
}
const screen = {
  getAllByRole: allByRole,
  getByRole: (role: string, options?: { name?: string; level?: number }) => {
    const hit = allByRole(role, options)[0];
    if (!hit) throw new Error(`Missing ${role} ${options?.name ?? ""}: ${norm(document.body.textContent).slice(0, 500)}`);
    return hit;
  },
  findByRole: (role: string, options?: { name?: string; level?: number }) => waitFor(() => screen.getByRole(role, options)),
  getByLabelText: byLabel,
  findByLabelText: (label: string) => waitFor(() => byLabel(label)),
};
const fireEvent = {
  click: (element: HTMLElement) => act(() => { element.click(); }),
  change: (element: HTMLInputElement, { target }: { target: { value: string } }) => act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(element, target.value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }),
};

const CONDITION_TITLES: Record<Lang, string[]> = {
  ca: ["1. El pilot", "2. Què són els punts", "3. Premis", "4. Fins quan", "5. Joc net", "6. El teu compte", "7. Responsabilitat", "8. Llei aplicable", "Per a comerços"],
  es: ["1. El piloto", "2. Qué son los puntos", "3. Premios", "4. Hasta cuándo", "5. Juego limpio", "6. Tu cuenta", "7. Responsabilidad", "8. Ley aplicable", "Para comercios"],
  en: ["1. The pilot", "2. What points are", "3. Rewards", "4. Until when", "5. Fair play", "6. Your account", "7. Liability", "8. Applicable law", "For shops"],
};
const PRIVACY_TITLES: Record<Lang, string[]> = {
  ca: ["1. Qui tracta les teves dades", "2. Quines dades tractem", "3. Per a què les fem servir i amb quina base legal", "4. Quant de temps les guardem", "5. Qui més veu les teves dades", "6. Què guardem al teu mòbil o navegador", "7. Els teus drets", "8. Edat mínima", "9. Seguretat", "10. Canvis"],
  es: ["1. Quién trata tus datos", "2. Qué datos tratamos", "3. Para qué los usamos y con qué base legal", "4. Cuánto tiempo los guardamos", "5. Quién más ve tus datos", "6. Qué guardamos en tu móvil o navegador", "7. Tus derechos", "8. Edad mínima", "9. Seguridad", "10. Cambios"],
  en: ["1. Who processes your data", "2. What data we process", "3. Why we use it and on what legal basis", "4. How long we keep it", "5. Who else sees your data", "6. What we store on your phone or browser", "7. Your rights", "8. Minimum age", "9. Security", "10. Changes"],
};
const blockCounts = (content: LegalDocumentContent) => {
  const blocks = content.sections.flatMap(section => section.blocks);
  return {
    paragraphs: blocks.filter(block => block.type === "paragraph").length,
    lists: blocks.filter(block => block.type === "list").length,
    tables: blocks.filter(block => block.type === "table").length,
    tableRows: blocks.reduce((total, block) => total + (block.type === "table" ? block.rows.length : 0), 0),
  };
};
const renderRoutes = (path: string) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}><LangProvider><TooltipProvider><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></TooltipProvider></LangProvider></QueryClientProvider>);
};
const renderAppAt = (path: string, lang: Lang = "es") => {
  useAppStore.setState({ lang, session: null });
  return renderRoutes(path);
};
const backFromOverlay = () => {
  const buttons = screen.getAllByRole("button", { name: "Volver" });
  fireEvent.click(buttons[buttons.length - 1]);
};

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ lang: "es", session: null });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState({}, "", "/");
});

describe("approved legal source structure", () => {
  it.each(["ca", "es", "en"] as Lang[])("conditions %s keeps every heading and block count", lang => {
    const content = LEGAL_CONDITIONS[lang];
    expect(content.sections.map(section => section.title)).toEqual(CONDITION_TITLES[lang]);
    expect(content.sections.at(-1)?.anchor).toBe("comercos");
    expect(blockCounts(content)).toEqual({ paragraphs: 6, lists: 8, tables: 0, tableRows: 0 });
    expect(content.introduction).toHaveLength(1);
    expect(JSON.stringify(content)).not.toContain("{#");
  });
  it.each(["ca", "es", "en"] as Lang[])("privacy %s keeps every heading, paragraph, list and table row", lang => {
    const content = LEGAL_PRIVACY[lang];
    expect(content.sections.map(section => section.title)).toEqual(PRIVACY_TITLES[lang]);
    expect(blockCounts(content)).toEqual({ paragraphs: 26, lists: 9, tables: 2, tableRows: 16 });
    expect(content.introduction).toHaveLength(0);
    expect(JSON.stringify(content)).not.toContain("{#");
  });
});

describe("public legal routes", () => {
  it.each([
    ["ca", "Condicions del pilot", "1. El pilot"],
    ["es", "Condiciones del piloto", "1. El piloto"],
    ["en", "Pilot terms", "1. The pilot"],
  ] as const)("/condicions renders in %s without an account", async (lang, title, section) => {
    renderAppAt("/condicions", lang);
    expect(await screen.findByRole("heading", { name: title, level: 1 })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: section, level: 2 })).toBeInTheDocument();
    expect(useAppStore.getState().session).toBeNull();
  });
  it.each([
    ["ca", "Política de privacitat", "1. Qui tracta les teves dades"],
    ["es", "Política de privacidad", "1. Quién trata tus datos"],
    ["en", "Privacy policy", "1. Who processes your data"],
  ] as const)("/privacitat renders in %s without an account", async (lang, title, section) => {
    renderAppAt("/privacitat", lang);
    expect(await screen.findByRole("heading", { name: title, level: 1 })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: section, level: 2 })).toBeInTheDocument();
    expect(document.querySelectorAll("dl")).toHaveLength(16);
    expect(document.querySelector("table")).toBeNull();
    expect(useAppStore.getState().session).toBeNull();
  });
  it("lands smoothly on the shops anchor", async () => {
    const scroll = vi.spyOn(HTMLElement.prototype, "scrollIntoView");
    renderAppAt("/condicions#comercos", "ca");
    expect(await screen.findByRole("heading", { name: "Per a comerços", level: 2 })).toHaveAttribute("id", "comercos");
    await waitFor(() => expect(scroll).toHaveBeenCalledWith({ behavior: "smooth", block: "start" }));
    expect(document.body).not.toHaveTextContent("{#comercos}");
  });
  it("offers loading and an error with Back", async () => {
    const first = renderAppAt("/condicions?state=loading");
    expect(document.querySelector("[aria-busy]")).toBeInTheDocument();
    first.unmount();
    renderAppAt("/privacitat?state=error");
    expect(await screen.findByRole("alert")).toHaveTextContent("No se ha podido cargar el documento.");
    expect(screen.getByRole("button", { name: "Volver" })).toBeInTheDocument();
  });
});

describe("return preserves the originating form", () => {
  it("keeps entry consent and invitation", async () => {
    renderAppAt("/login");
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "¿Te ha invitado alguien? (opcional)" }));
    fireEvent.change(screen.getByLabelText("Código de invitación"), { target: { value: "FRIEND-42" } });
    fireEvent.click(screen.getByRole("link", { name: "condiciones del piloto" }));
    expect(await screen.findByRole("heading", { name: "Condiciones del piloto", level: 1 })).toBeInTheDocument();
    backFromOverlay();
    expect(await screen.findByLabelText("Código de invitación")).toHaveValue("FRIEND-42");
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
  });
  it("keeps the access sheet email", async () => {
    renderAppAt("/home?access=profile");
    const email = await screen.findByLabelText("Correo electrónico");
    fireEvent.change(email, { target: { value: "vecina@example.test" } });
    fireEvent.click(screen.getByRole("link", { name: "política de privacidad" }));
    expect(await screen.findByRole("heading", { name: "Política de privacidad", level: 1 })).toBeInTheDocument();
    window.history.replaceState({}, "", "/privacitat");
    backFromOverlay();
    expect(await screen.findByLabelText("Correo electrónico")).toHaveValue("vecina@example.test");
  });
  it("keeps an unsaved profile field", async () => {
    useAppStore.setState({ session: { user: { id: "legal-profile", email: "perfil@example.test" }, createdAt: "2026-11-28T10:00:00Z" } });
    renderRoutes("/profile");
    const name = await screen.findByLabelText("Nombre");
    fireEvent.change(name, { target: { value: "Valor sin guardar" } });
    fireEvent.click(screen.getByRole("link", { name: "Política de privacidad" }));
    expect(await screen.findByRole("heading", { name: "Política de privacidad", level: 1 })).toBeInTheDocument();
    backFromOverlay();
    expect(await screen.findByLabelText("Nombre")).toHaveValue("Valor sin guardar");
  });
  it("keeps business fields and returns from the shops anchor", async () => {
    renderAppAt("/business-signup");
    const name = await screen.findByLabelText("Nombre comercial");
    fireEvent.change(name, { target: { value: "Forn de prova" } });
    fireEvent.click(screen.getByRole("link", { name: "condiciones de uso" }));
    expect(await screen.findByRole("heading", { name: "Para comercios", level: 2 })).toBeInTheDocument();
    backFromOverlay();
    expect(await screen.findByLabelText("Nombre comercial")).toHaveValue("Forn de prova");
  });
});

describe("legal links never open another tab", () => {
  it.each([
    "src/components/AccessConsent.tsx",
    "src/components/AccessDoorChoice.tsx",
    "src/components/AccountAccessSheet.tsx",
    "src/pages/Profile.tsx",
    "src/pages/BusinessSignup.tsx",
  ])("%s", file => {
    expect(readFileSync(file, "utf8")).not.toMatch(/target=["']_blank["']/);
  });
});
