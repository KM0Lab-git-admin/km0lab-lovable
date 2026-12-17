import { ChevronRight, QrCode, type LucideIcon } from "lucide-react";
import DemoQrProgress from "@/components/DemoQrProgress";
import { Button } from "@/components/ui/button";
import { t, tf, type Lang } from "@/lib/i18n";

interface DemoQrHomeCardProps {
  scanned: number;
  total: number;
  lang: Lang;
  onOpen: () => void;
  /** Defaults keep the demo card; the town challenge supplies its own title, icon, bar and note. */
  title?: string;
  icon?: LucideIcon;
  showBar?: boolean;
  note?: string;
}

const DemoQrHomeCard = ({ scanned, total, lang, onOpen, title, icon: Icon = QrCode, showBar = false, note }: DemoQrHomeCardProps) => (
  <Button type="button" variant="bubbleSurface" onClick={onOpen} className="h-auto w-full justify-between gap-3 rounded-3xl bg-card p-4 text-left text-km0-blue-800 shadow-[var(--shadow-bubble)]">
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-km0-yellow-500 text-km0-blue-900"><Icon aria-hidden className="!h-5 !w-5" /></span>
      <span className="min-w-0 flex-1 space-y-1.5 whitespace-normal">
        <span className="block font-ui text-sm font-extrabold">{title ?? t("demo.qr.title", lang)} · {tf("demo.qr.progress", lang, { count: scanned, total })}</span>
        {showBar && <DemoQrProgress scanned={scanned} total={total} lang={lang} showLabel={false} />}
        {note && <span className="block font-body text-xs font-normal text-muted-foreground">{note}</span>}
      </span>
    </span>
    <ChevronRight aria-hidden className="!h-5 !w-5 shrink-0" />
  </Button>
);

export default DemoQrHomeCard;
