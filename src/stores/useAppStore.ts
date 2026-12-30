/**
 * useAppStore — Estado global unificado (Zustand + persist).
 *
 * Fuente única de verdad para sesión, perfil, idioma y ubicación
 * (CP + población). Persiste en `localStorage` bajo la clave `km0_app`.
 *
 * Notas de diseño:
 *  - Mientras estamos en fase de mock, los servicios `services/mock/*`
 *    leen y escriben a través de las acciones expuestas aquí
 *    (`setSession`, `setProfile`, …). Cuando llegue el backend real
 *    bastará con que esas mismas acciones se llamen desde el cliente
 *    real (Twilio + SQL en Railway).
 *  - React Query se sigue usando SOLO para datos remotos (eventos del
 *    chat / agenda). Nada local vive en React Query.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LANGS, type Lang } from "@/lib/i18n";

export interface AppUser {
  id: string;
  email: string;
  name?: string | null;
  /** Initial balance returned by verify-otp; later movements stay local. */
  points?: number;
}

export interface AppSession {
  user: AppUser;
  createdAt: string;
  /** Used only by the authorized OTP exchange; never sent to other routes. */
  accessToken?: string;
  /** Server-owned welcome amount, when verify-otp returns one. */
  pointsAwarded?: number;
}

export interface AppProfile {
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  contact_shared: boolean;
  postal_code: string | null;
  town: string | null;
  avatar_url: string | null;
}


interface AppState {
  // session / profile
  session: AppSession | null;
  /** Perfiles indexados por userId (multi-cuenta en el mismo dispositivo). */
  profiles: Record<string, AppProfile>;

  // i18n + ubicación
  lang: Lang;
  postalCode: string | null;
  town: string | null;

  // pending OTP (entre `requestOtp` y `verifyOtp`)
  pendingOtp: { email: string; postal_code?: string; town?: string; invite_code?: string } | null;

  // Notificaciones: timestamp ISO de la última vez que el usuario abrió
  // el panel de notificaciones. Se usa para comparar contra
  // `fecha_publicacion` de cada noticia y decidir si hay no leídas.
  notificationsLastSeenAt: string | null;

  /** True while browsing a town chosen from the showcase list instead of a real postal code. */
  isShowcase: boolean;

  // ─── actions ───────────────────────────────
  setLang: (l: Lang) => void;
  setLocation: (postalCode: string | null, town: string | null) => void;

  setSession: (s: AppSession | null) => void;
  setPendingOtp: (p: AppState["pendingOtp"]) => void;

  upsertProfile: (userId: string, patch: Partial<AppProfile>) => void;
  getProfile: (userId: string) => AppProfile | null;

  markNotificationsSeen: () => void;
  setShowcase: (value: boolean) => void;

  signOut: () => void;
}

const emptyProfile = (email: string | null = null): AppProfile => ({
  first_name: null,
  last_name: null,
  email,
  phone: null,
  contact_shared: false,
  postal_code: null,
  town: null,
  avatar_url: null,
});


export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      session: null,
      profiles: {},
      lang: "ca",
      postalCode: null,
      town: null,
      pendingOtp: null,
      notificationsLastSeenAt: null,
      isShowcase: false,

      setLang: (l) => {
        if (!(LANGS as string[]).includes(l)) return;
        set({ lang: l });
      },
      setLocation: (postalCode, town) => set(state => {
        const userId = state.session?.user.id;
        const profile = userId ? state.profiles[userId] : null;
        return { postalCode, town, ...(userId && profile ? { profiles: { ...state.profiles, [userId]: { ...profile, postal_code: postalCode, town } } } : {}) };
      }),

      setSession: (s) => set(state => {
        const profile = s ? state.profiles[s.user.id] : null;
        return { session: s, ...(profile?.postal_code && profile.town ? { postalCode: profile.postal_code, town: profile.town } : {}) };
      }),
      setPendingOtp: (p) => set({ pendingOtp: p }),

      upsertProfile: (userId, patch) =>
        set((state) => {
          const current = state.profiles[userId] ?? emptyProfile();
          return {
            profiles: { ...state.profiles, [userId]: { ...current, ...patch } },
            ...(state.session?.user.id === userId && ("postal_code" in patch || "town" in patch)
              ? { postalCode: patch.postal_code ?? current.postal_code, town: patch.town ?? current.town } : {}),
          };
        }),
      getProfile: (userId) => get().profiles[userId] ?? null,

      markNotificationsSeen: () =>
        set({ notificationsLastSeenAt: new Date().toISOString() }),

      setShowcase: (value) => set({ isShowcase: value }),

      signOut: () => set({ session: null, pendingOtp: null }),
    }),
    {
      name: "km0_app",
      version: 1,
      merge: (persisted, current) => {
        const saved = persisted as Partial<AppState> | undefined;
        const profiles = Object.fromEntries(Object.entries(saved?.profiles ?? {}).map(([id, profile]) => [id, {
          first_name: profile.first_name ?? null, last_name: profile.last_name ?? null,
          email: profile.email ?? null, phone: profile.phone ?? null,
          contact_shared: profile.contact_shared === true,
          postal_code: profile.postal_code ?? null, town: profile.town ?? null, avatar_url: profile.avatar_url ?? null,
        }]));
        return { ...current, ...saved, profiles };
      },
      // No persistimos `pendingOtp` (es efímero del flujo OTP en curso).
      partialize: (s) => ({
        session: s.session,
        profiles: s.profiles,
        lang: s.lang,
        postalCode: s.postalCode,
        town: s.town,
        notificationsLastSeenAt: s.notificationsLastSeenAt,
        isShowcase: s.isShowcase,
      }),
    },
  ),
);

/** Helper: crea perfil sembrado si no existe (idempotente). */
export const ensureProfileSeed = (
  user: AppUser,
  metadata?: { postal_code?: string; town?: string },
) => {
  const { profiles, upsertProfile } = useAppStore.getState();
  if (profiles[user.id]) return;
  upsertProfile(user.id, {
    ...emptyProfile(user.email),
    postal_code: metadata?.postal_code ?? null,
    town: metadata?.town ?? null,
  });
};
