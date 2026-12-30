import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { isDemoVideoSeen, parseDemoQrMode, setDemoVideoSeen } from "@/services/demoQr";
import type { DemoQrPreviewMode } from "@/types/demoQr";

export function useDemoQrMode(): DemoQrPreviewMode {
  const [params] = useSearchParams();
  return parseDemoQrMode(params.get("demo"));
}

/** The intro video is offered once per device; `?demo=video-first` replays the first visit. */
export function useDemoVideo(enabled: boolean) {
  const mode = useDemoQrMode();
  const [open, setOpen] = useState(() => {
    if (!enabled) return false;
    if (mode === "video-first") setDemoVideoSeen(false);
    return !isDemoVideoSeen();
  });
  const close = useCallback(() => { setDemoVideoSeen(true); setOpen(false); }, []);
  const replay = useCallback(() => setOpen(true), []);
  return { open, close, replay };
}
