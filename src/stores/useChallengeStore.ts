import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ChallengeState {
  friendInvited: boolean;
  businessInvited: boolean;
  markFriendInvited: () => void;
  markBusinessInvited: () => void;
}

/** Local example progress of the town challenge; production replaces it behind services/challenge. */
export const useChallengeStore = create<ChallengeState>()(persist(set => ({
  friendInvited: false,
  businessInvited: false,
  markFriendInvited: () => set({ friendInvited: true }),
  markBusinessInvited: () => set({ businessInvited: true }),
}), { name: "km0_challenge" }));
