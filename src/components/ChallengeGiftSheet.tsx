import ChallengeGiftForm from "@/components/ChallengeGiftForm";
import RedeemMerchandiseOverlay from "@/components/RedeemMerchandiseOverlay";
import ListStateGate from "@/components/ListStateGate";
import { t, tf, type Lang } from "@/lib/i18n";
import type { GiftRequest, GiftStatus } from "@/types/gift";
interface ChallengeGiftSheetProps {
  open: boolean; onClose: () => void; lang: Lang; container: HTMLElement | null;
  data: GiftStatus | null; loading: boolean; error: string | null; submitting: boolean;
  onRetry: () => void; onSubmit: (request: GiftRequest) => Promise<unknown>; onRules: () => void; onPrivacy: () => void;
}
const ChallengeGiftSheet = ({ open, onClose, lang, container, data, loading, error, submitting, onRetry, onSubmit, onRules, onPrivacy }: ChallengeGiftSheetProps) => {
  if (!open) return null;
  return <RedeemMerchandiseOverlay mode="gift" container={container} onClose={onClose} title={t("challenge.gift.title", lang)}>
    <ListStateGate loading={loading} error={!!error || data?.status === "error"} errorText={t("challenge.gift.error", lang)} retryLabel={t("merchants.error.retry", lang)} onRetry={onRetry} loadingTestId="gift-loading">
      {data && <div className="space-y-4">
        <p role="note" className="rounded-3xl bg-km0-yellow-500 p-4 font-ui text-sm font-bold text-km0-blue-900">{tf("challenge.shirts_left", lang, { n: data.shirtsLeft, total: 25 })}</p>
        {data.status === "soldout" ? <p role="status" className="rounded-3xl bg-card p-5 font-ui text-base font-bold text-km0-blue-900">{t("challenge.gift.soldout", lang)}</p> : data.status === "sent" ? <p role="status" className="rounded-3xl bg-card p-5 font-ui text-base font-bold text-km0-blue-900">{t("challenge.gift.sent", lang)}</p> : <ChallengeGiftForm lang={lang} submitting={submitting} onSubmit={onSubmit} onRules={onRules} onPrivacy={onPrivacy} />}
      </div>}
    </ListStateGate>
  </RedeemMerchandiseOverlay>;
};
export default ChallengeGiftSheet;
