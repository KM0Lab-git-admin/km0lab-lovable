import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DemoQrState {
  videoSeen: boolean;
  setVideoSeen: (seen: boolean) => void;
}

/** Remembers on this device that the demo intro video was already offered. */
export const useDemoQrStore = create<DemoQrState>()(persist(set => ({
  videoSeen: false,
  setVideoSeen: videoSeen => set({ videoSeen }),
}), { name: "km0_demo_qr" }));
