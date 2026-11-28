import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useLang } from "@/contexts/LangContext";
import { t } from "@/lib/i18n";
import { rendersShowcaseBadgeInHeader } from "@/lib/showcaseVisibility";
import { useAppStore } from "@/stores/useAppStore";
/** Lovable-only chrome. Product pages receive their frame from App. */
const DeviceShell = ({ children }: { children: ReactNode }) => {
  const { lang } = useLang();
  const { pathname } = useLocation();
  const isShowcase = useAppStore(s => s.isShowcase);
  return (
    <div className="flex min-h-dvh w-full items-center justify-center overflow-hidden bg-km0-beige-50">
      <div data-bp="vertical-mobile portrait" className="relative flex h-[min(calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)),920px)] w-[min(100vw,420px)] flex-col overflow-hidden rounded-3xl border-2 border-km0-blue-700/80 bg-km0-beige-50 shadow-device-frame">
        {isShowcase && !rendersShowcaseBadgeInHeader(pathname) && <span className="pointer-events-none absolute left-1/2 top-1 z-30 -translate-x-1/2 rounded-full bg-muted/90 px-2 py-0.5 font-ui text-[10px] font-semibold leading-none text-muted-foreground">{t("demo.badge", lang)}</span>}
        {children}
      </div>
    </div>
  );
};
export default DeviceShell;
