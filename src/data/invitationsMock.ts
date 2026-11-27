import type { InvitationRecord } from "@/types/invitation";
import { INVITE_REWARDS } from "@/data/inviteConfig";

/**
 * Datos SIMULADOS del seguimiento de invitaciones (piloto frontend).
 * Ejemplo: 1 amigo con el registro completado y 1 amigo en proceso.
 */
const now = new Date();
const iso = (daysAgo: number, hour = 11, minute = 0): string => {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const INVITATIONS_MOCK: InvitationRecord[] = [
  {
    id: "inv-01",
    kind: "person",
    status: "granted",
    displayName: "Marta G.",
    startedAt: iso(3, 9, 0),
    completedAt: iso(3, 9, 12),
    grantedAt: iso(3, 9, 20),
    points: INVITE_REWARDS.person,
  },
  {
    id: "inv-02",
    kind: "person",
    status: "started",
    displayName: null,
    startedAt: iso(1, 20, 10),
    completedAt: null,
    grantedAt: null,
    points: INVITE_REWARDS.person,
  },
];

/** Variante con la recompensa del amigo completado todavía procesándose. */
export const INVITATIONS_MOCK_PENDING: InvitationRecord[] = [
  { ...INVITATIONS_MOCK[0], status: "pending", grantedAt: null },
  ...INVITATIONS_MOCK.slice(1),
];
