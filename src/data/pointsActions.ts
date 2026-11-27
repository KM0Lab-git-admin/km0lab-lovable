import { INVITE_REWARDS } from "@/data/inviteConfig";
import { MOCK_POINTS } from "@/data/mockPointsConfig";
import type { PointAction } from "@/types/points";

/**
 * Acciones del piloto para ganar puntos en KM0 LAB: registrarse, escanear el
 * QR de un comercio e invitar a un amigo.
 *
 * MOCK: refleja las acciones configuradas en el panel de puntos.
 * - completed: true → el usuario ya ha obtenido los puntos.
 * - completed: false → acción pendiente por realizar.
 */
export const POINTS_ACTIONS: PointAction[] = [
  {
    id: "signup",
    apiType: "signup",
    titleKey: "points.actions.signup.title",
    descriptionKey: "points.actions.signup.description",
    typeKey: "points.actions.type.signup",
    points: MOCK_POINTS.signup,
    completed: true,
    icon: "user-plus",
  },
  {
    id: "scan",
    apiType: "scan",
    titleKey: "points.actions.scan.title",
    descriptionKey: "points.actions.scan.description",
    typeKey: "points.actions.type.scan",
    points: MOCK_POINTS.scan,
    completed: false,
    icon: "qr",
  },
  {
    id: "invite_friend",
    apiType: "invite_friend",
    titleKey: "points.actions.invite_friend.title",
    descriptionKey: "points.actions.invite_friend.description",
    typeKey: "points.actions.type.invite_friend",
    points: INVITE_REWARDS.person,
    completed: false,
    icon: "share",
  },
];
