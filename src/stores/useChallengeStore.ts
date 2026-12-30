import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ChallengeState {
  shopSuggestions: Record<string, string[]>;
  scannedShops: Record<string, Record<string, string[]>>;
  submitShops: (userId: string, names: string[]) => void;
  markShopScanned: (userId: string, scenario: string, id: string) => void;
  friendInvited: boolean;
  friendRegistered: boolean;
  markFriendRegistered: () => void;
  businessInvited: boolean;
  markFriendInvited: () => void;
  markBusinessInvited: () => void;
}

/** Local example progress of the town challenge; production replaces it behind services/challenge. */
export const useChallengeStore = create<ChallengeState>()(persist(set => ({
  shopSuggestions: {},
  scannedShops: {},
  submitShops: (userId, names) => set(state => ({ shopSuggestions: { ...state.shopSuggestions, [userId]: names } })),
  markShopScanned: (userId, scenario, id) => set(state => ({ scannedShops: { ...state.scannedShops, [userId]: { ...state.scannedShops[userId], [scenario]: Array.from(new Set([...(state.scannedShops[userId]?.[scenario] ?? []), id])) } } })),
  friendInvited: false,
  friendRegistered: false,
  markFriendRegistered: () => set({ friendRegistered: true }),
  businessInvited: false,
  markFriendInvited: () => set({ friendInvited: true }),
  markBusinessInvited: () => set({ businessInvited: true }),
}), { name: "km0_challenge" }));
