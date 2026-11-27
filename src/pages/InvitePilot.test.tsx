import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Invite from "@/pages/Invite";
import MyInvitations from "@/pages/MyInvitations";
import PointsActions from "@/pages/PointsActions";
import Login from "@/pages/Login";
import InviteHomeCard from "@/components/InviteHomeCard";
import { useAppStore } from "@/stores/useAppStore";
import { requestOtp } from "@/services/mock/auth";
import { getReferralReferenceForUser } from "@/data/inviteConfig";
import type { InvitationsSummary } from "@/types/invitation";

vi.mock("@/components/AccountBottomTabs", () => ({ default: () => null }));
vi.mock("@/services/mock/auth", async (original) => ({
  ...(await original<typeof import("@/services/mock/auth")>()),
  requestOtp: vi.fn(),
}));


Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
type Matcher = string | RegExp;
const norm = (value: string | null) => (value ?? "").replace(/\s+/g, " ").trim();
const matches = (value: string, matcher: Matcher) => (typeof matcher === "string" ? value === matcher : matcher.test(value));
const byText = (scope: ParentNode, matcher: Matcher): HTMLElement[] => {
  const hits = Array.from(scope.querySelectorAll<HTMLElement>("body *")).concat(Array.from(scope.querySelectorAll<HTMLElement>("*")))
    .filter((element, index, all) => all.indexOf(element) === index && element.tagName !== "SCRIPT" && matches(norm(element.textContent), matcher));
  return hits.filter(element => !hits.some(other => other !== element && element.contains(other)));
};
const accessibleName = (element: HTMLElement) => norm(element.getAttribute("aria-label") ?? element.textContent);
const queries = (scope: ParentNode) => ({
  queryByText: (matcher: Matcher) => byText(scope, matcher)[0] ?? null,
  getByText: (matcher: Matcher) => {
    const hit = byText(scope, matcher)[0];
    if (!hit) throw new Error(`Text not found: ${String(matcher)}\n${norm(document.body.textContent)}`);
    return hit;
  },
  queryAllByRole: (role: "button" | "listitem" | "radiogroup" | "tablist", options?: { name: Matcher }) => {
    const selector = role === "button" ? "button" : role === "listitem" ? "li" : `[role="${role}"]`;
    return Array.from(scope.querySelectorAll<HTMLElement>(selector)).filter(element => !options || matches(accessibleName(element), options.name));
  },
});
const screen = {
  ...queries(document),
  getAllByRole: (role: "button" | "listitem", options?: { name: Matcher }) => queries(document).queryAllByRole(role, options),
  getByRole: (role: "button", options: { name: Matcher }) => {
    const hit = queries(document).queryAllByRole(role, options)[0];
    if (!hit) throw new Error(`Role not found: ${String(options.name)}`);
    return hit;
  },
  queryByRole: (role: "button" | "radiogroup" | "tablist", options?: { name: Matcher }) => queries(document).queryAllByRole(role, options)[0] ?? null,
  queryByTestId: (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`),
  getByTestId: (id: string) => {
    const hit = document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    if (!hit) throw new Error(`Test id not found: ${id}`);
    return hit;
  },
  queryByLabelText: (label: string): HTMLInputElement | null => {
    const tag = Array.from(document.querySelectorAll("label")).find(element => norm(element.textContent) === label);
    if (tag?.htmlFor) return document.getElementById(tag.htmlFor) as HTMLInputElement | null;
    return document.querySelector<HTMLInputElement>(`[aria-label="${label}"]`);
  },
  getByLabelText: (label: string): HTMLInputElement => {
    const hit = screen.queryByLabelText(label);
    if (!hit) throw new Error(`Label not found: ${label}`);
    return hit;
  },
  findByText: (matcher: Matcher) => waitFor(() => screen.getByText(matcher)),
  findByRole: (role: "button", options: { name: Matcher }) => waitFor(() => screen.getByRole(role, options)),
  findByTestId: (id: string) => waitFor(() => screen.getByTestId(id)),
};
const within = (element: HTMLElement) => queries(element);
async function waitFor<T>(read: () => T): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try { return read(); } catch (error) {
      if (attempt > 60) throw error;
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 25)); });
    }
  }
}
const fireEvent = {
  click: (element: HTMLElement) => act(() => { element.click(); }),
  change: (element: HTMLInputElement, { target }: { target: { value: string } }) => act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(element, target.value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }),
  submit: (form: HTMLFormElement) => act(async () => {
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await new Promise(resolve => setTimeout(resolve, 0));
  }),
};
const mounted: { root: Root; container: HTMLDivElement }[] = [];
const render = (node: ReactNode) => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  act(() => root.render(node));
};
const cleanup = () => {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
};

const USER_ID = "pilot-inviter";

const LocationProbe = () => {
  const location = useLocation();
  return <output data-testid="location">{JSON.stringify({ path: location.pathname, state: location.state })}</output>;
};

const renderAt = (path: string, element: ReactNode, routePath: string) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/previous", path]} initialIndex={1}>
        <Routes>
          <Route path={routePath} element={element} />
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

const location = () => JSON.parse(screen.getByTestId("location").textContent ?? "{}") as { path: string; state: Record<string, unknown> | null };

beforeEach(() => {
  useAppStore.setState({ lang: "es", town: "Malgrat de Mar", session: { user: { id: USER_ID, email: "pilot@example.test" }, createdAt: "2026-11-27" } });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Invite a friend", () => {
  const renderInvite = (query = "") => renderAt(`/invite${query}`, <Invite />, "/invite");

  it("has no business entry and explains rewards with the data values", async () => {
    renderInvite();
    expect(await screen.findByText("Tus amigos premiados: 1 de 3")).toBeInTheDocument();
    expect(screen.queryByText(/negocio/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    expect(screen.getByText(/Ganas 50 puntos por cada amigo que complete su registro, hasta 3 amigos\./)).toBeInTheDocument();
    expect(screen.getByText("+50 puntos por amigo")).toBeInTheDocument();
    expect(screen.getByText("1 amigo con el registro en curso")).toBeInTheDocument();
  });

  it("uses the singular and the limit-reached notice with friendLimit 1, keeping the channels", async () => {
    renderInvite("?limit=1");
    expect(await screen.findByText("Has llegado al máximo de 1 amigo premiado")).toBeInTheDocument();
    expect(screen.getByText(/hasta 1 amigo\./)).toBeInTheDocument();
    expect(screen.getByText(/los nuevos amigos ya no suman puntos/)).toBeInTheDocument();
    expect(screen.getByText("¿Cómo quieres enviar la invitación?")).toBeInTheDocument();
  });

  it("shows the no-points notice with friendLimit 0, without 0 de 0 or bar, keeping channels and code", async () => {
    renderInvite("?limit=0");
    expect(await screen.findByText(/con tu invitación ya no se ganan puntos por invitar/)).toBeInTheDocument();
    expect(screen.queryByTestId("invite-friend-status")).not.toBeInTheDocument();
    expect(screen.queryByText(/0 de 0/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ganas \d+ puntos por cada amigo/)).not.toBeInTheDocument();
    expect(screen.getByText("¿Cómo quieres enviar la invitación?")).toBeInTheDocument();
    expect(screen.getByTestId("invite-code")).toHaveTextContent(getReferralReferenceForUser(USER_ID));
  });

  it("copies the inviter code", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    renderInvite();
    fireEvent.click(await screen.findByRole("button", { name: "Copiar" }));
    await act(async () => { await Promise.resolve(); });
    expect(writeText).toHaveBeenCalledWith(getReferralReferenceForUser(USER_ID));
  });

  it("shows neither status nor code to guests", async () => {
    useAppStore.setState({ session: null });
    renderInvite();
    await screen.findByText("¿Cómo quieres compartirlo?");
    expect(screen.queryByTestId("invite-friend-status")).not.toBeInTheDocument();
    expect(screen.queryByTestId("invite-code")).not.toBeInTheDocument();
  });
});

describe("My invitations", () => {
  it("has no business filter or counter and shows X de N", async () => {
    renderAt("/my-invitations", <MyInvitations />, "/my-invitations");
    expect(await screen.findByText("1 de 3")).toBeInTheDocument();
    expect(screen.getByText("Amigos premiados")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.queryByText(/negocio/i)).not.toBeInTheDocument();
  });

  it("hides X de N with friendLimit 0", async () => {
    renderAt("/my-invitations?limit=0", <MyInvitations />, "/my-invitations");
    expect(await screen.findByText("Puntos pendientes")).toBeInTheDocument();
    expect(screen.queryByText("Amigos premiados")).not.toBeInTheDocument();
    expect(screen.queryByText(/ de 0/)).not.toBeInTheDocument();
  });
});

describe("Invite home card", () => {
  const summary = (friendLimit: number): InvitationsSummary => ({ personsRegistered: 1, pointsEarned: 50, pointsPending: 0, friendLimit });
  const renderCard = (value: InvitationsSummary) =>
    renderAt("/home", <InviteHomeCard isAuthed onInvite={() => {}} onLogin={() => {}} onCreateAccount={() => {}} onViewInvitations={() => {}} invitationSummary={value} />, "/home");

  it("shows the friend badge and X de N without business", () => {
    renderCard(summary(3));
    expect(screen.getByText("+50 puntos por amigo")).toBeInTheDocument();
    expect(screen.getByText("1 de 3 amigos premiados · 50 puntos")).toBeInTheDocument();
    expect(screen.queryByText(/negocio/i)).not.toBeInTheDocument();
  });

  it("shows only the points with friendLimit 0", () => {
    renderCard(summary(0));
    expect(screen.getByText("50 puntos")).toBeInTheDocument();
    expect(screen.queryByText(/0 de 0/)).not.toBeInTheDocument();
  });
});

describe("Points actions", () => {
  it("lists only the three pilot actions and the invite one shows X de N and opens /invite", async () => {
    renderAt("/points-actions", <PointsActions />, "/points-actions");
    const invite = await screen.findByRole("button", { name: /Invita a un amigo/ });
    expect(screen.getByText("Primer registro en la app")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").find(item => item.textContent?.includes("Bonificación al escanear el QR de un comercio."))).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByText(/cumplea/i)).not.toBeInTheDocument();
    expect(within(invite).getByText("1 de 3")).toBeInTheDocument();
    fireEvent.click(invite);
    expect(location().path).toBe("/invite");
  });

  it("shows the no-points note with friendLimit 0", async () => {
    renderAt("/points-actions?limit=0", <PointsActions />, "/points-actions");
    const invite = await screen.findByRole("button", { name: /Invita a un amigo/ });
    expect(within(invite).getByText("No suma puntos en tu caso")).toBeInTheDocument();
    expect(within(invite).queryByText(/ de /)).not.toBeInTheDocument();
  });
});

describe("Login invitation code and full pilot", () => {
  beforeEach(() => {
    useAppStore.setState({ session: null });
    vi.mocked(requestOtp).mockResolvedValue({ error: null });
  });
  const renderLogin = (query = "") => renderAt(`/login${query}`, <Login />, "/login");
  const toEmailStep = () => {
    fireEvent.click(document.querySelector<HTMLElement>('[role="checkbox"]') as HTMLElement);
    fireEvent.click(screen.getByRole("button", { name: "Continuar con el correo" }));
  };
  const submit = async (email = "friend@example.test") => {
    toEmailStep();
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: email } });
    await fireEvent.submit(screen.getByLabelText("Correo electrónico").closest("form") as HTMLFormElement);
    await screen.findByTestId("location");
  };

  it("keeps the field folded without ref and sends no code", async () => {
    renderLogin();
    expect(screen.queryByLabelText("Código de invitación")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "¿Te ha invitado alguien?" })).toBeInTheDocument();
    await submit();
    expect(location()).toMatchObject({ path: "/check-email", state: { referralReference: null } });
  });

  it("opens and prefills the field with the URL ref, which is sent when untouched", async () => {
    renderLogin("?ref=km0-abc");
    expect(screen.getByLabelText("Código de invitación")).toHaveValue("km0-abc");
    expect(screen.getByText("Invitación aplicada")).toBeInTheDocument();
    await submit();
    expect(location().state).toMatchObject({ referralReference: "km0-abc" });
  });

  it("sends the typed code over the URL ref, trimmed", async () => {
    renderLogin("?ref=km0-abc");
    fireEvent.change(screen.getByLabelText("Código de invitación"), { target: { value: "  FRIEND-9 " } });
    await submit();
    expect(location().state).toMatchObject({ referralReference: "FRIEND-9" });
  });

  it("falls back to the URL ref when the field is emptied", async () => {
    renderLogin("?ref=km0-abc");
    fireEvent.change(screen.getByLabelText("Código de invitación"), { target: { value: "  " } });
    await submit();
    expect(location().state).toMatchObject({ referralReference: "km0-abc" });
  });

  it("sends a code typed after unfolding the field", async () => {
    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: "¿Te ha invitado alguien?" }));
    fireEvent.change(screen.getByLabelText("Código de invitación"), { target: { value: "FRIEND-1" } });
    await submit();
    expect(location().state).toMatchObject({ referralReference: "FRIEND-1" });
  });

  describe("with the pilot_full error", () => {
    beforeEach(() => {
      vi.mocked(requestOtp).mockResolvedValue({ error: { message: "Pilot full", code: "pilot_full" } });
    });
    const showNotice = async () => {
      renderLogin();
      toEmailStep();
      fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "late@example.test" } });
      await fireEvent.submit(screen.getByLabelText("Correo electrónico").closest("form") as HTMLFormElement);
      expect(await screen.findByText("El piloto está completo")).toBeInTheDocument();
    };

    it("replaces the form with the notice", async () => {
      await showNotice();
      expect(screen.queryByLabelText("Correo electrónico")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Enviar|Continuar|Entrar/ })).not.toBeInTheDocument();
    });

    it("explores the app as a guest", async () => {
      await showNotice();
      fireEvent.click(screen.getByRole("button", { name: "Explorar la App" }));
      expect(location().path).toBe("/home");
    });

    it("goes back to the previous step", async () => {
      await showNotice();
      fireEvent.click(screen.getAllByRole("button", { name: "Volver" }).at(-1) as HTMLElement);
      expect(location().path).toBe("/previous");
    });
  });
});

describe("presentation stays data-free", () => {
  const files = ["src/pages/Invite.tsx", "src/pages/MyInvitations.tsx", "src/pages/PointsActions.tsx", "src/pages/Login.tsx", "src/components/InviteHomeCard.tsx", "src/components/InviteCodeField.tsx", "src/components/PilotFullNotice.tsx"];
  it.each(files)("%s has no fetch, reward constants or hard-coded limit", async (file) => {
    const { readFileSync } = await import("node:fs");
    const source = readFileSync(file, "utf8");
    expect(source).not.toMatch(/\bfetch\(/);
    expect(source).not.toMatch(/INVITE_REWARDS|MOCK_POINTS|@\/data\/(?!legalRoutes")/);
    expect(source).not.toMatch(/friendLimit\s*[:=]\s*\d/);
  });
});
