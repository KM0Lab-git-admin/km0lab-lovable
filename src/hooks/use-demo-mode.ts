import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { isDemoModeRequest, useDemoModeStore } from "@/stores/useDemoModeStore";

/** True once a `?demo=1` link was opened on this device; it only changes copy. */
export function useDemoMode(): boolean {
  const [params] = useSearchParams();
  const requested = isDemoModeRequest(params.get("demo"));
  const active = useDemoModeStore(state => state.active);
  const activate = useDemoModeStore(state => state.activate);
  useEffect(() => { if (requested && !active) activate(); }, [requested, active, activate]);
  return active || requested;
}
