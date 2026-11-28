import { townChoiceAccount } from "@/data/townChoiceAccess";
import { signOut } from "@/services/mock/auth";

export interface TownChoiceAccess {
  accountTown: string | null;
  blocked: boolean;
}

/** Synchronous preview hydration makes the warning present on the first sheet render. */
export function getTownChoiceAccess(preview: string | null): TownChoiceAccess {
  return preview === "real-town-account"
    ? { accountTown: townChoiceAccount.town, blocked: true }
    : { accountTown: null, blocked: false };
}

export async function signOutTownChoiceAccount(): Promise<TownChoiceAccess> {
  await signOut();
  return { accountTown: null, blocked: false };
}