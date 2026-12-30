import RedeemMerchandiseOverlay from "@/components/RedeemMerchandiseOverlay";
import { Button } from "@/components/ui/button";
import { t, type Lang } from "@/lib/i18n";

interface DemoEndSheetProps { open: boolean; onClose: () => void; onAction: () => void; lang: Lang; container: HTMLElement | null; }

/** Full-screen end of the demo: a thank-you and one single action, with no gift or redemption. */
const DemoEndSheet = ({ open, onClose, onAction, lang, container }: DemoEndSheetProps) => {
  if (!open) return null;
  return <RedeemMerchandiseOverlay mode="gift" container={container} onClose={onClose} title={t("demo.end.title", lang)}>
    <div data-testid="demo-end" className="flex min-h-full flex-col justify-center gap-6 py-6 text-center">
      <div className="space-y-3">
        <p className="font-body text-sm leading-relaxed text-km0-blue-800">{t("demo.end.explanation", lang)}</p>
        <p className="font-ui text-lg font-bold text-km0-blue-800">{t("demo.end.text", lang)}</p>
      </div>
      <Button type="button" variant="bubblePrimary" onClick={onAction} className="h-auto w-full whitespace-normal">{t("demo.end.action", lang)}</Button>
    </div>
  </RedeemMerchandiseOverlay>;
};

export default DemoEndSheet;
