import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AccountAccessFlow from "@/components/AccountAccessFlow";
import ChallengeGiftSheet from "@/components/ChallengeGiftSheet";
import ChallengeLegalSheet from "@/components/ChallengeLegalSheet";
import ChallengeSurveySheet from "@/components/ChallengeSurveySheet";
import ChallengeShopsSheet from "@/components/ChallengeShopsSheet";
import ChallengeStepRow from "@/components/ChallengeStepRow";
import DemoQrProgress from "@/components/DemoQrProgress";
import ListStateGate from "@/components/ListStateGate";
import ScreenHeader from "@/components/ScreenHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/contexts/LangContext";
import { useChallenge, useChallengeLinks } from "@/hooks/use-challenge";
import { useGift } from "@/hooks/use-gift";
import { useSurvey } from "@/hooks/use-survey";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { useShareLink } from "@/hooks/useShareLink";
import { t, tf, type TKey } from "@/lib/i18n";
import { useAppStore } from "@/stores/useAppStore";
import type { LegalDocumentId } from "@/types/legal";
import type { ChallengeStep, ChallengeStepId } from "@/types/challenge";

type ChallengeSheet = "rules" | "shops" | "survey";
const STEP_TITLE: Record<ChallengeStepId, TKey> = {
  register: "challenge.step.register", friend: "challenge.step.friend", business: "challenge.step.business", shops: "challenge.step.shops", survey: "challenge.step.survey",
};

const Challenge = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const isShowcase = useAppStore(state => state.isShowcase);
  const challenge = useChallenge();
  const links = useChallengeLinks();
  const survey = useSurvey();
  const gift = useGift(challenge.data);
  const friendShare = useShareLink({ link: links.friendLink ?? "", text: tf("invite.share.person_text", lang, { link: links.friendLink ?? "" }), title: t("share.title", lang) });
  const businessShare = useShareLink({ link: links.businessLink ?? "", text: tf("challenge.business_share_text", lang, { link: links.businessLink ?? "" }), title: t("share.title", lang) });
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [sheet, setSheet] = useState<ChallengeSheet | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [legalDocument, setLegalDocument] = useState<LegalDocumentId | null>(null);
  const scrollRef = useDragScroll("vertical");

  if (isShowcase) return <Navigate to="/home" replace />;

  const shareWithFriend = async () => { await friendShare.share(); challenge.markFriendInvited(); };
  const shareWithBusiness = async () => { await businessShare.share(); challenge.markBusinessInvited(); };
  const data = challenge.data;

  const actionFor = (step: ChallengeStep, openAccount: () => void) => {
    if (step.status === "done") return undefined;
    if (step.id === "register") return { label: t("demo.qr.create_account", lang), onClick: openAccount, primary: true };
    if (step.id === "friend") return step.status === "invited"
      ? { label: t("challenge.share_again", lang), onClick: shareWithFriend }
      : { label: t("challenge.share", lang), onClick: shareWithFriend, primary: true };
    if (step.id === "business") return { label: t("challenge.share", lang), onClick: shareWithBusiness, primary: true };
    const target: ChallengeSheet = step.id;
    return { label: t(step.id === "survey" ? "challenge.survey.answer" : challenge.variant === "a" ? "challenge.shops.write" : "demo.qr.scan", lang), onClick: () => setSheet(target), primary: true };
  };

  return <div ref={setContainer} data-variant={challenge.variant} className="relative flex h-full w-full flex-col overflow-hidden bg-km0-beige-50">
    <ScreenHeader title={t("challenge.title", lang)} onBack={() => navigate("/home")} backAriaLabel={t("common.back", lang)} />
    <AccountAccessFlow isAuthed={challenge.isAuthed} container={container}>{access => (
      <div className="flex min-h-0 flex-1 flex-col">
        {!challenge.loading && !challenge.error && data && <div role="note" data-testid="challenge-shirts" className="mx-4 mt-4 shrink-0 space-y-1 rounded-3xl bg-km0-yellow-500 p-4 text-km0-blue-900">
          {data.shirtsLeft > 0 ? <>
            <p className="font-ui text-sm font-extrabold">{tf("challenge.shirts_notice", lang, { n: data.shirtsLeft })}</p>
            <p className="font-body text-xs">{t("challenge.shirts_note", lang)}</p>
          </> : <p className="font-ui text-sm font-extrabold">{t("challenge.shirts_out", lang)}</p>}
        </div>}
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-7 pt-4">
          <ListStateGate loading={challenge.loading} error={challenge.error} errorText={t("challenge.error", lang)} retryLabel={t("merchants.error.retry", lang)} onRetry={challenge.reload} loadingTestId="challenge-loading">
            {data?.steps.length === 0 && <p role="status" className="rounded-3xl bg-card p-4 font-ui text-sm text-km0-blue-900">{t("challenge.shops.upcoming", lang)}</p>}
            {data && data.steps.length > 0 && <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-brand text-xl font-black text-km0-blue-800">{tf("challenge.max_points", lang, { points: data.maxPoints })}</p>
                <Button type="button" variant="bubbleLink" onClick={() => setLegalDocument("challenge-rules")} className="px-3 text-sm underline">{t("challenge.rules", lang)}</Button>
              </div>
              <DemoQrProgress scanned={data.doneCount} total={data.total} lang={lang} />
              <ol className="space-y-3">
                {data.steps.map(step => <ChallengeStepRow
                  key={step.id}
                  stepId={step.id}
                  order={step.order}
                  title={t(STEP_TITLE[step.id], lang)}
                  pointsLabel={tf("challenge.points", lang, { points: step.points })}
                  done={step.status === "done"}
                  doneLabel={t("challenge.done", lang)}
                  hint={step.status === "invited" ? t("challenge.friend_invited", lang) : undefined}
                  lockedLabel={step.locked ? t("challenge.locked", lang) : undefined}
                  action={actionFor(step, () => access.open("puntos"))}
                />)}
              </ol>
              {gift.data?.canClaim && <Button type="button" variant="bubblePrimary" onClick={() => setGiftOpen(true)} className="min-h-12 w-full whitespace-normal">{t("challenge.gift.claim", lang)}</Button>}
            </div>}
          </ListStateGate>
        </div>
      </div>
    )}</AccountAccessFlow>
    <ChallengeShopsSheet open={sheet === "shops"} onClose={() => setSheet(null)} lang={lang} container={container} variant={challenge.variant} data={data} isAuthed={challenge.isAuthed} onSubmit={challenge.submitShops} onScan={challenge.scanShop} />
    <ChallengeSurveySheet open={sheet === "survey" || survey.previewOpen} onClose={() => { setSheet(null); survey.dismissPreview(); }} lang={lang} container={container} sent={survey.sent} loading={survey.loading} error={survey.error} submitting={survey.submitting} onRetry={survey.reload} onSubmit={survey.submit} />
    <ChallengeGiftSheet open={giftOpen || gift.previewOpen} onClose={() => { setGiftOpen(false); gift.dismissPreview(); }} lang={lang} container={container} data={gift.data} loading={gift.loading} error={gift.error} submitting={gift.submitting} onRetry={gift.reload} onSubmit={gift.submit} onRules={() => setLegalDocument("challenge-rules")} onPrivacy={() => setLegalDocument("privacy")} />
    <ChallengeLegalSheet documentId={legalDocument} onClose={() => setLegalDocument(null)} onPrivacy={() => setLegalDocument("privacy")} lang={lang} container={container} />
  </div>;
};

export default Challenge;
