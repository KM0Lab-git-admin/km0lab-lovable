import { INVITATIONS_MOCK, INVITATIONS_MOCK_PENDING } from "@/data/invitationsMock";
import { INVITE_REWARDS } from "@/data/inviteConfig";
import type { InvitationRecord, InvitationsSummary } from "@/types/invitation";

/**
 * Servicio MOCK del seguimiento de invitaciones.
 *
 * PENDIENTE DE BACKEND: sustituir por el endpoint real de registros
 * atribuidos al usuario (GET /api/v1/referrals/me o equivalente) y por el
 * tope `friendLimit` que da la API. El backend resuelve la atribución y el
 * abono de los puntos; aquí no se escribe nada ni se conceden puntos reales.
 */
export type InvitationsVariant = "default" | "pending" | "empty";

const ALLOWED_PREVIEW_LIMITS = new Set(["3", "1", "0"]);

/** Example limit; the pilot preview can force it with `?limit=3|1|0`. */
export const resolveMockFriendLimit = (params: URLSearchParams): number => {
  const forced = params.get("limit");
  return forced && ALLOWED_PREVIEW_LIMITS.has(forced) ? Number(forced) : INVITE_REWARDS.friendLimit;
};

export const fetchInvitations = async (
  variant: InvitationsVariant = "default",
): Promise<InvitationRecord[]> => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  if (variant === "empty") return [];
  if (variant === "pending") return INVITATIONS_MOCK_PENDING;
  return INVITATIONS_MOCK;
};

/** Resumen derivado: los puntos pendientes no suman a «Punts guanyats». */
export const summarizeInvitations = (records: InvitationRecord[], friendLimit: number): InvitationsSummary =>
  records.reduce<InvitationsSummary>(
    (acc, record) => {
      const registered = record.status === "granted" || record.status === "pending";
      if (registered) acc.personsRegistered += 1;
      if (record.status === "granted") acc.pointsEarned += record.points;
      if (record.status === "pending") acc.pointsPending += record.points;
      return acc;
    },
    { personsRegistered: 0, pointsEarned: 0, pointsPending: 0, friendLimit },
  );
