import { z } from "zod";
import { BUSINESS_API_PROXY_URL, businessApiHeaders } from "@/services/businessApiClient";
import { ensureProfileSeed, useAppStore, type AppSession } from "@/stores/useAppStore";
import type { AccessError, AccessResult } from "@/types/access";

type OtpMetadata = { postal_code?: string; town?: string };

const apiUserSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  email: z.string().email(),
  name: z.string().nullish(),
  points: z.number(),
});

const verifyResponseSchema = z.object({
  access_token: z.string().min(1),
  user: apiUserSchema,
  points_awarded: z.number().nullish(),
});

const previewParam = (name: string): string | null =>
  typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(name);

/** Preview outcomes stay local and never reach UAT. */
const previewError = (): AccessError | null => {
  const state = previewParam("state");
  if (state === "pilot-full") return { message: "Pilot full", code: "pilot_full" };
  if (state === "ip-limited") return { message: "Too many attempts", code: "ip_limited" };
  if (state === "send-failed") return { message: "Send failed", code: "send_failed" };
  if (state === "offline" || previewParam("social") === "offline") return { message: "Offline", code: "offline" };
  return null;
};

const statusError = (status: number, verifying: boolean): AccessError => {
  if (status === 409) return { message: "Pilot full", code: "pilot_full" };
  if (status === 429) return { message: "Too many attempts", code: "ip_limited" };
  if (verifying && status === 400) return { message: "Invalid or expired code", code: "invalid_code" };
  return { message: "Send failed", code: "send_failed" };
};

const postOtp = (path: string, payload: Record<string, string>): Promise<Response> =>
  fetch(`${BUSINESS_API_PROXY_URL}${path}`, {
    method: "POST",
    headers: businessApiHeaders(),
    body: JSON.stringify(payload),
  });

const inviteCodeFor = (email: string): string | undefined => {
  const fromUrl = previewParam("ref")?.trim();
  if (fromUrl) return fromUrl;
  const pending = useAppStore.getState().pendingOtp;
  return pending?.email === email ? pending.invite_code : undefined;
};

const pendingMetadata = (email: string, metadata?: OtpMetadata) => {
  const store = useAppStore.getState();
  const pending = store.pendingOtp?.email === email ? store.pendingOtp : null;
  return {
    postalCode: metadata?.postal_code ?? pending?.postal_code ?? store.postalCode ?? "",
    town: metadata?.town ?? pending?.town ?? store.town ?? undefined,
  };
};

/** Request a real six-digit email code through the explicitly authorized proxy route. */
export const requestOtp = async (
  email: string,
  metadata?: OtpMetadata,
): Promise<{ error: AccessError | null }> => {
  const trimmed = email.trim();
  if (!trimmed) return { error: { message: "Email requerido" } };
  const preview = previewError();
  if (preview) return { error: preview };

  const store = useAppStore.getState();
  const { postalCode, town } = pendingMetadata(trimmed, metadata);
  const inviteCode = inviteCodeFor(trimmed);
  const payload: Record<string, string> = {
    email: trimmed,
    lang: store.lang,
    postal_code: postalCode,
    terms_version: "2",
    ...(inviteCode ? { invite_code: inviteCode } : {}),
  };

  let response: Response;
  try {
    response = await postOtp("/api/v1/auth/request-otp", payload);
  } catch {
    return { error: { message: "Offline", code: "offline" } };
  }
  if (!response.ok) return { error: statusError(response.status, false) };

  store.setPendingOtp({
    email: trimmed,
    ...(postalCode ? { postal_code: postalCode } : {}),
    ...(town ? { town } : {}),
    ...(inviteCode ? { invite_code: inviteCode } : {}),
  });
  return { error: null };
};

/** Verify the code, create the local session and keep all later activity simulated. */
export const verifyOtp = async (email: string, code: string): Promise<AccessResult> => {
  const trimmed = email.trim();
  const normalizedCode = code.trim();
  const preview = previewError();
  if (preview) return { error: preview };
  if (!normalizedCode) return { error: { message: "Invalid or expired code", code: "invalid_code" } };

  const store = useAppStore.getState();
  const pending = store.pendingOtp?.email === trimmed ? store.pendingOtp : null;
  const { postalCode, town } = pendingMetadata(trimmed);
  const inviteCode = inviteCodeFor(trimmed);
  const payload: Record<string, string> = {
    email: trimmed,
    code: normalizedCode,
    postal_code: postalCode,
    terms_version: "2",
    ...(inviteCode ? { invite_code: inviteCode } : {}),
  };

  let response: Response;
  try {
    response = await postOtp("/api/v1/auth/verify-otp", payload);
  } catch {
    return { error: { message: "Offline", code: "offline" } };
  }
  if (!response.ok) return { error: statusError(response.status, true) };

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return { error: { message: "Invalid server response", code: "send_failed" } };
  }
  const parsed = verifyResponseSchema.safeParse(json);
  if (!parsed.success) return { error: { message: "Invalid server response", code: "send_failed" } };

  const apiUser = parsed.data.user;
  const userId = apiUser.id === undefined ? apiUser.email : String(apiUser.id);
  const pointsAwarded = parsed.data.points_awarded ?? undefined;
  const session: AppSession = {
    accessToken: parsed.data.access_token,
    user: {
      id: userId,
      email: apiUser.email,
      name: apiUser.name,
      points: apiUser.points,
    },
    createdAt: new Date().toISOString(),
    ...(pointsAwarded !== undefined ? { pointsAwarded } : {}),
  };
  const registrationWelcome = !store.profiles[userId] && !store.isShowcase &&
    (pending?.postal_code ?? store.postalCode) === "08380";

  store.setSession(session);
  store.setPendingOtp(null);
  ensureProfileSeed(session.user, {
    postal_code: pending?.postal_code ?? store.postalCode ?? undefined,
    town: pending?.town ?? town,
  });
  return { error: null, registrationWelcome, ...(pointsAwarded !== undefined ? { pointsAwarded } : {}) };
};
