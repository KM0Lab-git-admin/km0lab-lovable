/**
 * Mock de autenticación (fase de maquetación).
 *
 * Las funciones mantienen la firma para que el porte al backend real
 * (Twilio + Railway) sea solo un cambio de implementación. El estado
 * vive en `useAppStore` (Zustand), no en localStorage directamente.
 *
 *  - El OTP por correo vive en `services/accessApi.ts`; este módulo no
 *    contiene códigos de demostración ni simula request/verify.
 *  - `loginWithProvider`, `getSignInMethods`, `linkProvider`: redes
 *    sociales; estados con `?social=` y `?methods=`.
 *  - `signOut()`: limpia sesión.
 *  - `getSession()` / `onAuthChange()`: utilitarios legacy basados en
 *    el store; preferir `useAuth()` en componentes.
 */
import { useAppStore, ensureProfileSeed, type AppSession, type AppUser } from "@/stores/useAppStore";
import type { AccessError, AccessProvider, AccessResult, SignInMethods } from "@/types/access";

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
