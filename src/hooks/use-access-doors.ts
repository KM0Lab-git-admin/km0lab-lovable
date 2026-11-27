import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import type { AccessProvider } from "@/types/access";

const ALL: AccessProvider[] = ["google", "facebook", "apple"];
const isProvider = (value: string): value is AccessProvider => (ALL as string[]).includes(value);

/**
 * Social networks offered on this platform, already ordered. Production reads
 * configuration; this example reads `?providers=` and `?platform=` only here.
 */
export const resolveAccessDoors = (search: string): AccessProvider[] => {
  const params = new URLSearchParams(search);
  const explicit = params.get("providers");
  if (explicit !== null) {
    return explicit.split(",").map((v) => v.trim()).filter(isProvider).filter((v, i, all) => all.indexOf(v) === i);
  }
  if (params.get("platform") === "iphone") return ["apple"];
  return ALL;
};

export const useAccessDoors = (): { providers: AccessProvider[] } => {
  const { search } = useLocation();
  const providers = useMemo(() => resolveAccessDoors(search), [search]);
  return { providers };
};
