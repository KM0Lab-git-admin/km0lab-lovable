import BubbleSheet from "@/components/BubbleSheet";
import ChallengeShopSuggestions from "@/components/ChallengeShopSuggestions";
import { t, type Lang } from "@/lib/i18n";

interface ChallengeShopsSheetProps {
  open: boolean; onClose: () => void; container: HTMLElement | null; lang: Lang;
  submitted: boolean;
  onSubmit: (names: string[]) => Promise<void>;
}

/** Variant A only: the neighbour proposes three shops. Scanning lives on the demo QR screen. */
const ChallengeShopsSheet = ({ open, onClose, container, lang, submitted, onSubmit }: ChallengeShopsSheetProps) => (
  <BubbleSheet open={open} onClose={onClose} container={container} lang={lang} title={t("challenge.shops.title", lang)}>
    <ChallengeShopSuggestions lang={lang} submitted={submitted} onSubmit={onSubmit} />
  </BubbleSheet>
);
export default ChallengeShopsSheet;
