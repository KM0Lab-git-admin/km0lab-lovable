import { ChevronDown } from "lucide-react";
import Km0Logo from "@/components/Km0Logo";
import NotificationBell from "@/components/NotificationBell";
import UserGreeting from "@/components/UserGreeting";
import { Button } from "@/components/ui/button";
import { useLang } from "@/contexts/LangContext";
import { t } from "@/lib/i18n";
import TownArt from "@/components/TownArt";

export interface HomeHeroProps {
  cityName: string;
  hasAlerts: boolean;
  onToggleAlerts: () => void;
  showGreeting?: boolean;
  townArtSrc?: string | null;
  /** Grouped scopes: small "El teu poble" label and the town name as a button. */
  onChangeTown?: () => void;
  /** Showcase mark painted above the town name when the territory comes from the demo list. */
  showcaseBadge?: boolean;
}

const HomeHero = ({ cityName, hasAlerts, onToggleAlerts, showGreeting = true, townArtSrc, onChangeTown, showcaseBadge = false }: HomeHeroProps) => {
  const { lang } = useLang();
  return (
    <header className="relative z-20 shrink-0 overflow-hidden bg-km0-yellow-500 shadow-[var(--shadow-bubble)]">
      <div className={`relative flex items-center gap-2.5 px-4 py-3 ${showcaseBadge ? "min-h-[114px]" : "min-h-[97px]"}`}>
        <div className="relative z-10 flex min-w-0 max-w-[50%] shrink-0 flex-col items-start gap-1.5">
          {showcaseBadge && <span className="pointer-events-none rounded-full bg-muted/90 px-2 py-0.5 font-ui text-[10px] font-semibold leading-none text-muted-foreground">{t("demo.badge", lang)}</span>}
          {onChangeTown ? (
            <div className="flex min-w-0 flex-col items-start">
              <span className="font-ui text-[11px] font-bold text-km0-blue-800/80">{t("territory.homeTown", lang)}</span>
              <h1 className="min-w-0 max-w-full">
                <Button variant="bubbleSurface" type="button" onClick={onChangeTown} aria-haspopup="dialog" className="h-auto min-h-0 max-w-full gap-1 whitespace-normal p-0 text-left font-brand text-[19px] font-black leading-tight text-km0-blue-800">
                  {cityName}<ChevronDown aria-hidden className="!h-4 !w-4 shrink-0" strokeWidth={3} />
                </Button>
              </h1>
            </div>
          ) : <h1 className="font-brand text-[19px] font-black leading-tight text-km0-blue-800">{cityName}</h1>}
          <Km0Logo className="h-[26px] w-auto max-w-full" />
        </div>
        <div className="pointer-events-none relative -mb-[7px] -mr-[11px] -mt-[2px] min-w-0 flex-1 self-stretch">
          <TownArt
            src={townArtSrc}
            className="absolute inset-0 h-full w-full select-none object-contain object-right-bottom"
          />
        </div>
        <NotificationBell hasAlerts={hasAlerts} onClick={onToggleAlerts} ariaLabel={t(hasAlerts ? "notifications.unread" : "notifications.none", lang)} className="absolute right-3 top-2 z-10" />
      </div>
      {showGreeting && <div><UserGreeting name="Albert" points={1259} nextLevel={3000} /></div>}
    </header>
  );
};
export default HomeHero;
