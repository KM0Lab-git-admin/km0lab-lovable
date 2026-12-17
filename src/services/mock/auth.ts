/**
 * Mock de autenticación (fase de maquetación).
 *
 * Las funciones mantienen la firma para que el porte al backend real
 * (Twilio + Railway) sea solo un cambio de implementación. El estado
 * vive en `useAppStore` (Zustand), no en localStorage directamente.
 *
 *  - `requestOtp(email, metadata)`: registra pendingOtp. Con
 *    `?state=pilot-full` en la URL responde el error `pilot_full` (piloto
 *    sin plazas); en producción lo decide la API.
 *  - `verifyOtp(email, code)`: acepta cualquier código de 4 dígitos,
 *    crea sesión y siembra el perfil.
 *  - `requestOtp` también responde `ip_limited` (`?state=ip-limited`),
 *    envío fallido (`?state=send-failed`) y `offline` (`?state=offline`).
 *  - `loginWithProvider`, `getSignInMethods`, `linkProvider`: redes
 *    sociales; estados con `?social=` y `?methods=`.
 *  - `signOut()`: limpia sesión.
 *  - `getSession()` / `onAuthChange()`: utilitarios legacy basados en
 *    el store; preferir `useAuth()` en componentes.
 */
import { useAppStore, ensureProfileSeed, type AppSession, type AppUser } from "@/stores/useAppStore";
import type { AccessError, AccessProvider, AccessResult, SignInMethods } from "@/types/access";

/** Código de demostración válido para cualquier email en el prototipo. */
export const DEMO_OTP_CODE = "123456";

export type MockUser = AppUser;
export type MockSession = AppSession;

export const getSession = (): MockSession | null => useAppStore.getState().session;

export const onAuthChange = (cb: (s: MockSession | null) => void): (() => void) => {
  return useAppStore.subscribe((state, prev) => {
    if (state.session !== prev.session) cb(state.session);
  });
};

export type { AccessProvider, AccessErrorCode, AccessError, AccessResult, SignInMethods } from "@/types/access";

const previewParam = (name: string): string | null =>
  typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(name);

const isPilotFullPreview = (): boolean => previewParam("state") === "pilot-full";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const never = () => new Promise<never>(() => {});

/** Preview-only outcomes of a social network (`?social=`), shared by sign-in and linking. */
const socialPreviewOutcome = async (): Promise<AccessResult | null> => {
  const social = previewParam("social");
  if (social === "loading") return never();
  await wait(400);
  if (social === "cancelled") return { error: null, cancelled: true };
  if (social === "failed") return { error: { message: "Provider failed", code: "provider_failed" } };
  if (social === "no-email") return { error: { message: "Email missing", code: "email_missing" } };
  if (social === "offline") return { error: { message: "Offline", code: "offline" } };
  return null;
};

const METHODS_KEY = (userId: string) => `km0_signin_methods:${userId}`;
interface StoredMethods { createdWith: SignInMethods["createdWith"]; emailLinkedAt: string; providers: SignInMethods["providers"]; referralReference?: string | null }

const readMethods = (userId: string): StoredMethods | null => {
  try {
    const raw = localStorage.getItem(METHODS_KEY(userId));
    return raw ? (JSON.parse(raw) as StoredMethods) : null;
  } catch { return null; }
};
const writeMethods = (userId: string, value: StoredMethods) => {
  try { localStorage.setItem(METHODS_KEY(userId), JSON.stringify(value)); } catch { /* storage blocked: methods stay session-only */ }
};

const maskEmail = (email: string): string => {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  return `${local.slice(0, 1)}***@${domain}`;
};

/**
 * Social sign-in: creates a session like `verifyOtp`. The network only gives
 * name, email and an account identifier (never shown); no photo is requested.
 */
export const loginWithProvider = async (
  provider: AccessProvider,
  meta?: { referralReference?: string | null },
): Promise<AccessResult> => {
  const preview = await socialPreviewOutcome();
  if (preview) return preview;
  if (isPilotFullPreview()) return { error: { message: "Pilot full", code: "pilot_full" } };
  // Facebook never supplies an email trusted as verified in this pilot.
  if (provider === "facebook") return { error: { message: "Email missing", code: "email_missing" } };

  const account = { email: `vei.${provider}@example.test`, name: "Veí", subject: `${provider}-sub-0001` };
  const store = useAppStore.getState();
  const session: MockSession = {
    user: { id: `mock-${provider}-${account.subject}`, email: account.email },
    createdAt: new Date().toISOString(),
  };
  const registrationWelcome = !store.profiles[session.user.id] && !store.isShowcase &&
    store.postalCode === "08380";
  store.setSession(session);
  ensureProfileSeed(session.user, { postal_code: store.postalCode ?? undefined, town: store.town ?? undefined });
  if (!readMethods(session.user.id)) {
    writeMethods(session.user.id, { createdWith: provider, emailLinkedAt: session.createdAt, providers: [{ provider, linkedAt: session.createdAt }], referralReference: meta?.referralReference ?? null });
  }
  return { error: null, registrationWelcome };
};

/** Sign-in methods of the signed-in user; `?methods=` drives preview states. */
export const getSignInMethods = async (user: { id: string; email: string }, sessionCreatedAt: string): Promise<SignInMethods> => {
  const mode = previewParam("methods");
  if (mode === "loading") return never();
  await wait(250);
  if (mode === "error") throw new Error("Sign-in methods unavailable");
  const stored = readMethods(user.id) ?? { createdWith: "email" as const, emailLinkedAt: sessionCreatedAt, providers: [] };
  return {
    createdWith: mode === "empty" ? "email" : stored.createdWith,
    email: { address: maskEmail(user.email), linkedAt: stored.emailLinkedAt },
    providers: mode === "empty" ? [] : stored.providers,
  };
};

/** Links a network to the signed-in account; `?methods=conflict` answers `identifier_taken`. */
export const linkProvider = async (userId: string, provider: AccessProvider, sessionCreatedAt: string): Promise<AccessResult> => {
  const preview = await socialPreviewOutcome();
  if (preview) return preview;
  if (previewParam("methods") === "conflict") return { error: { message: "Identifier taken", code: "identifier_taken" } };
  const stored = readMethods(userId) ?? { createdWith: "email" as const, emailLinkedAt: sessionCreatedAt, providers: [] };
  if (!stored.providers.some((p) => p.provider === provider)) {
    stored.providers.push({ provider, linkedAt: new Date().toISOString() });
  }
  writeMethods(userId, stored);
  return { error: null };
};

export const requestOtp = async (
  email: string,
  metadata?: { postal_code?: string; town?: string },
): Promise<{ error: AccessError | null }> => {
  const trimmed = email.trim();
  if (!trimmed) return { error: { message: "Email requerido" } };
  if (isPilotFullPreview()) {
    await new Promise((r) => setTimeout(r, 250));
    return { error: { message: "Pilot full", code: "pilot_full" } };
  }
  const state = previewParam("state");
  if (state === "ip-limited") { await wait(250); return { error: { message: "Too many attempts", code: "ip_limited" } }; }
  if (state === "send-failed") { await wait(250); return { error: { message: "Send failed" } }; }
  if (previewParam("social") === "offline" || state === "offline") { await wait(250); return { error: { message: "Offline", code: "offline" } }; }
  useAppStore.getState().setPendingOtp({ email: trimmed, ...metadata });
  await new Promise((r) => setTimeout(r, 250));
  return { error: null };
};

export const verifyOtp = async (
  email: string,
  code: string,
): Promise<AccessResult> => {
  // Prototipo: no se envían correos reales. Cualquier email entra con el
  // código de demostración DEMO_OTP_CODE.
  if (code !== DEMO_OTP_CODE) return { error: { message: "Código no válido" } };
  await new Promise((r) => setTimeout(r, 200));

  const store = useAppStore.getState();
  const pending = store.pendingOtp;

  const session: MockSession = {
    user: {
      id: `mock-${btoa(email).replace(/=/g, "")}`,
      email: email.trim(),
    },
    createdAt: new Date().toISOString(),
  };

  const registrationWelcome = !store.profiles[session.user.id] && !store.isShowcase &&
    (store.pendingOtp?.postal_code ?? store.postalCode) === "08380";
  store.setSession(session);
  store.setPendingOtp(null);
  ensureProfileSeed(session.user, {
    postal_code: pending?.postal_code ?? store.postalCode ?? undefined,
    town: pending?.town ?? store.town ?? undefined,
  });
  return { error: null, registrationWelcome };
};

export const signOut = async (): Promise<void> => {
  useAppStore.getState().signOut();
};

/** Prototype-only global sign-out; production will invalidate every device session. */
export const logoutEverywhere = async (): Promise<{ error: AccessError | null }> => {
  await wait(400);
  if (previewParam("state") === "logout-error") return { error: { message: "Sign-out unavailable" } };
  await signOut();
  return { error: null };
};
