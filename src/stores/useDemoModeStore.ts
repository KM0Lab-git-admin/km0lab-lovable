import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DemoModeState {
  active: boolean;
  activate: () => void;
}

/** Remembers on this device that the visitor arrived through a `?demo=1` link. */
export const useDemoModeStore = create<DemoModeState>()(persist(set => ({
  active: false,
  activate: () => set({ active: true }),
}), { name: "km0_demo_mode" }));

/** `1` is the only value that turns demo mode on; other `?demo=` values stay preview states. */
export const isDemoModeRequest = (value: string | null): boolean => value === "1";

// Captured at start-up so the link works on any entry screen, before the postal code step.
if (typeof window !== "undefined" && isDemoModeRequest(new URLSearchParams(window.location.search).get("demo"))) useDemoModeStore.getState().activate();
