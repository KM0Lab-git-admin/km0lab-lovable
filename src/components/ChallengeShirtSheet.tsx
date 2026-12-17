import shirtConcept from "@/assets/km0-shirt-concept.png.asset.json";
import RedeemMerchandiseOverlay from "@/components/RedeemMerchandiseOverlay";
import { t, tf, type Lang } from "@/lib/i18n";

interface ChallengeShirtSheetProps { open: boolean; onClose: () => void; lang: Lang; container: HTMLElement | null; shirtsLeft: number; shirtsTotal: number; }

/** Shows illustrative challenge apparel with stock, pending a real product photo. */
const ChallengeShirtSheet = ({ open, onClose, lang, container, shirtsLeft, shirtsTotal }: ChallengeShirtSheetProps) => {
  if (!open) return null;
  return <RedeemMerchandiseOverlay mode="gift" container={container} onClose={onClose} title={t("challenge.shirt.title", lang)}>
    <div className="space-y-4">
      <figure className="space-y-2">
        <div data-testid="shirt-art" className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-3xl bg-card shadow-[var(--shadow-bubble)]"><img src={shirtConcept.url} alt={t("challenge.shirt.title", lang)} className="h-full w-full object-contain" /></div>
        <figcaption className="font-body text-xs text-muted-foreground">{t("challenge.shirt.image_note", lang)}</figcaption>
      </figure>
      <p role="note" className="rounded-3xl bg-km0-yellow-500 p-4 font-ui text-sm font-bold text-km0-blue-900">{shirtsLeft > 0 ? tf("challenge.shirts_left", lang, { n: shirtsLeft, total: shirtsTotal }) : t("challenge.shirts_out", lang)}</p>
      <ul className="space-y-2 rounded-3xl bg-card p-5 font-body text-sm text-km0-blue-900">
        <li>{t("challenge.shirt.free", lang)}</li>
        <li>{t("challenge.shirt.sizes", lang)}</li>
        <li>{t("challenge.shirt.delivery", lang)}</li>
      </ul>
    </div>
  </RedeemMerchandiseOverlay>;
};

export default ChallengeShirtSheet;
