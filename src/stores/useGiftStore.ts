import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GiftRequest } from "@/types/gift";
interface GiftState { requests: Record<string, GiftRequest>; save: (userId: string, request: GiftRequest) => void; }
/** Local requests only: no fulfilment, stock reservation or retention job. */
export const useGiftStore = create<GiftState>()(persist(set => ({ requests: {}, save: (userId, request) => set(state => ({ requests: { ...state.requests, [userId]: state.requests[userId] ?? request } })) }), { name: "km0_challenge_gift" }));
