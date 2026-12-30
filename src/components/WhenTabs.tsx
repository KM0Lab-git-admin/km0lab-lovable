// ============= Full file contents =============

import { cn } from "@/lib/utils";
import { useLang } from "@/contexts/LangContext";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

/**
 * WhenTabs — Píldoras para filtrar por rango temporal en la Agenda.
 * Labels vía i18n.
 */

export type WhenKey = "semana" | "mes" | "todos";

export const WHEN_KEYS: WhenKey[] = ["semana", "mes", "todos"];

interface WhenTabsProps {
  value: WhenKey;
  onChange: (key: WhenKey) => void;
  className?: string;
  compact?: boolean;
}

const labelKeyFor = (k: WhenKey) =>
  k === "semana" ? "agenda.when.week" : k === "mes" ? "agenda.when.month" : "agenda.when.all";

const WhenTabs = ({ value, onChange, className = "", compact = false }: WhenTabsProps) => {
  const { lang } = useLang();

  return (
    <div
      role="tablist"
      aria-label={t("agenda.when.aria", lang)}
      className={cn(
        "flex gap-2",
        className,
      )}
    >
      {WHEN_KEYS.map((key) => {
        const active = value === key;
        return (
          <Button variant="bubbleSurface"
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={cn(
              "h-auto min-h-10 min-w-0 flex-auto rounded-full px-3 py-2 font-ui text-xs font-bold text-km0-blue-800 whitespace-normal",
              compact && "h-auto min-w-0 flex-1 whitespace-normal px-1 text-[10px] leading-tight",
              active
                ? "bg-km0-yellow-400"
                : "bg-card",
            )}
          >
            {t(labelKeyFor(key), lang)}
          </Button>
        );
      })}
    </div>
  );
};

export default WhenTabs;
