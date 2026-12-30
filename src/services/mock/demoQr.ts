import { useDemoQrStore } from "@/stores/useDemoQrStore";
import type { DemoQrPreviewMode } from "@/types/demoQr";

const MODES: DemoQrPreviewMode[] = ["guest", "loading", "error", "all-scanned", "video-first"];

export const parseDemoQrMode = (value: string | null): DemoQrPreviewMode =>
  MODES.find(mode => mode === value) ?? "default";

export const isDemoVideoSeen = (): boolean => useDemoQrStore.getState().videoSeen;
export const setDemoVideoSeen = (seen: boolean): void => useDemoQrStore.getState().setVideoSeen(seen);
