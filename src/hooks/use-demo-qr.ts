import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { isDemoVideoSeen, listDemoQrShops, parseDemoQrMode, scanDemoShop, setDemoVideoSeen } from "@/services/demoQr";
import { useDemoQrStore } from "@/stores/useDemoQrStore";
import type { DemoQrList, DemoQrPreviewMode } from "@/types/demoQr";

export function useDemoQrMode(): DemoQrPreviewMode {
  const [params] = useSearchParams();
  return parseDemoQrMode(params.get("demo"));
}

/** Demo businesses with loading/error/reload; `?demo=` forces preview states. */
export function useDemoQrShops() {
  const [params, setParams] = useSearchParams();
  const mode = parseDemoQrMode(params.get("demo"));
  const scannedIds = useDemoQrStore(state => state.scannedIds);
  const [data, setData] = useState<DemoQrList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true); setError(false);
    listDemoQrShops(mode).then(result => { if (active) { setData(result); setLoading(false); } }, () => { if (active) { setError(true); setLoading(false); } });
    return () => { active = false; };
  }, [mode, scannedIds, version]);

  const reload = useCallback(() => {
    if (mode === "error" || mode === "loading") { const next = new URLSearchParams(params); next.delete("demo"); setParams(next, { replace: true }); }
    setVersion(value => value + 1);
  }, [mode, params, setParams]);

  return { data, loading, error, reload, forceGuest: mode === "guest", scan: scanDemoShop };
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
