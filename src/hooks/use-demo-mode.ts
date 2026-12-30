import { useEffect } from "react";
import { DEMO_TOWN_NAME } from "@/data/demo";
import { useSearchParams } from "react-router-dom";
import { isDemoModeRequest, useDemoModeStore } from "@/stores/useDemoModeStore";

/** Town the demo is based on, so screens never read the data constant themselves. */
export const useDemoTown = (): string => DEMO_TOWN_NAME;

/** True once a `?demo=1` link was opened on this device; it only changes copy. */
export function useDemoMode(): boolean {
  const [params] = useSearchParams();
  const requested = isDemoModeRequest(params.get("demo"));
  const active = useDemoModeStore(state => state.active);
  const activate = useDemoModeStore(state => state.activate);
  useEffect(() => { if (requested && !active) activate(); }, [requested, active, activate]);
  return active || requested;
}
