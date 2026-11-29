import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_QR_INITIAL_SCANNED } from "@/data/demoQrShops";

interface DemoQrState {
  scannedIds: string[];
  videoSeen: boolean;
  markScanned: (id: string) => void;
  setVideoSeen: (seen: boolean) => void;
}

/** Local example state for the demo circuit; production replaces it behind services/demoQr. */
export const useDemoQrStore = create<DemoQrState>()(persist(set => ({
  scannedIds: DEMO_QR_INITIAL_SCANNED,
  videoSeen: false,
  markScanned: id => set(state => state.scannedIds.includes(id) ? state : { scannedIds: [...state.scannedIds, id] }),
  setVideoSeen: videoSeen => set({ videoSeen }),
}), { name: "km0_demo_qr" }));
