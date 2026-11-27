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
 *  - `signOut()`: limpia sesión.
 *  - `getSession()` / `onAuthChange()`: utilitarios legacy basados en
 *    el store; preferir `useAuth()` en componentes.
 */
import { useAppStore, ensureProfileSeed, type AppSession, type AppUser } from "@/stores/useAppStore";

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

export type AccessErrorCode = "pilot_full";

export interface AccessError {
  message: string;
  code?: AccessErrorCode;
}

const isPilotFullPreview = (): boolean =>
  typeof window !== "undefined" && new URLSearchParams(window.location.search).get("state") === "pilot-full";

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
  useAppStore.getState().setPendingOtp({ email: trimmed, ...metadata });
  await new Promise((r) => setTimeout(r, 250));
  return { error: null };
};

export const verifyOtp = async (
  email: string,
  code: string,
): Promise<{ error: { message: string } | null }> => {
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

  store.setSession(session);
  store.setPendingOtp(null);
  ensureProfileSeed(session.user, {
    postal_code: pending?.postal_code ?? store.postalCode ?? undefined,
    town: pending?.town ?? store.town ?? undefined,
  });
  return { error: null };
};

export const signOut = async (): Promise<void> => {
  useAppStore.getState().signOut();
};
