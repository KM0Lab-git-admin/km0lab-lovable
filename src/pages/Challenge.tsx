import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AccountAccessFlow from "@/components/AccountAccessFlow";
import ChallengeShopsSheet from "@/components/ChallengeShopsSheet";
import ChallengeStepRow from "@/components/ChallengeStepRow";
import DemoEndSheet from "@/components/DemoEndSheet";
import DemoQrProgress from "@/components/DemoQrProgress";
import ListStateGate from "@/components/ListStateGate";
import ScreenHeader from "@/components/ScreenHeader";
import { useLang } from "@/contexts/LangContext";
import { useChallenge, useChallengeLinks } from "@/hooks/use-challenge";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { useShareLink } from "@/hooks/useShareLink";
import { t, tf, type TKey } from "@/lib/i18n";
import { useAppStore } from "@/stores/useAppStore";
import type { ChallengeStep, ChallengeStepId } from "@/types/challenge";

const STEP_TITLE: Record<ChallengeStepId, TKey> = {
  register: "challenge.step.register", shops: "challenge.step.shops_scan", friend: "challenge.step.friend", business: "challenge.step.business",
};

const Challenge = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const isShowcase = useAppStore(state => state.isShowcase);
  const challenge = useChallenge();
  const links = useChallengeLinks();
  const friendShare = useShareLink({ link: links.friendLink ?? "", text: tf("invite.share.person_text", lang, { link: links.friendLink ?? "" }), title: t("share.title", lang) });
  const businessShare = useShareLink({ link: links.businessLink ?? "", text: tf("challenge.business_share_text", lang, { link: links.businessLink ?? "" }), title: t("share.title", lang) });
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [shopsOpen, setShopsOpen] = useState(false);
  const [endDismissed, setEndDismissed] = useState(false);
  const scrollRef = useDragScroll("vertical");

  // The route only exists in the demo (town chosen after typing 00000), never in a real town.
  if (!isShowcase) return <Navigate to="/home" replace />;

  const shareWithFriend = async () => { await friendShare.share(); await challenge.markFriendInvited(); };
  const shareWithBusiness = async () => { await businessShare.share(); await challenge.markBusinessInvited(); };
  const data = challenge.data;
  const completed = !!data && data.total > 0 && data.doneCount === data.total;

  const actionFor = (step: ChallengeStep, openAccount: () => void) => {
    if (step.status === "done") return undefined;
    if (step.id === "register") return { label: t("demo.qr.create_account", lang), onClick: openAccount, primary: true };
    if (step.id === "friend") return step.status === "invited"
      ? { label: t("challenge.share_again", lang), onClick: shareWithFriend }
      : { label: t("challenge.share", lang), onClick: shareWithFriend, primary: true };
    if (step.id === "business") return { label: t("challenge.share", lang), onClick: shareWithBusiness, primary: true };
    return challenge.variant === "a"
      ? { label: t("challenge.shops.write", lang), onClick: () => setShopsOpen(true), primary: true }
      : { label: t("demo.qr.scan", lang), onClick: () => navigate("/demo-qr"), primary: true };
  };

  return <div ref={setContainer} data-variant={challenge.variant} className="relative flex h-full w-full flex-col overflow-hidden bg-km0-beige-50">
    <ScreenHeader title={t("challenge.title", lang)} onBack={() => navigate("/home")} backAriaLabel={t("common.back", lang)} />
    <AccountAccessFlow isAuthed={challenge.isAuthed} container={container}>{access => (
      <div className="flex min-h-0 flex-1 flex-col">
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-7 pt-4">
          <ListStateGate loading={challenge.loading} error={challenge.error} errorText={t("challenge.error", lang)} retryLabel={t("merchants.error.retry", lang)} onRetry={challenge.reload} loadingTestId="challenge-loading">
            {data?.steps.length === 0 && <p role="status" className="rounded-3xl bg-card p-4 font-ui text-sm text-km0-blue-900">{t("challenge.shops.upcoming", lang)}</p>}
            {data && data.steps.length > 0 && <div className="space-y-4">
              <p className="font-brand text-xl font-black text-km0-blue-800">{tf("challenge.points_progress", lang, { earned: data.earnedPoints, max: data.maxPoints })}</p>
              <DemoQrProgress scanned={data.doneCount} total={data.total} lang={lang} />
              <ol className="space-y-3">
                {data.steps.map(step => <ChallengeStepRow
                  key={step.id}
                  stepId={step.id}
                  order={step.order}
                  title={t(step.id === "shops" && challenge.variant === "a" ? "challenge.step.shops" : STEP_TITLE[step.id], lang)}
                  pointsLabel={tf("challenge.points", lang, { points: step.points })}
                  done={step.status === "done"}
                  doneLabel={t("challenge.done", lang)}
                  hint={step.status === "invited" ? t("challenge.friend_invited", lang) : undefined}
                  lockedLabel={step.locked ? t("challenge.locked", lang) : undefined}
                  action={actionFor(step, () => access.open("puntos"))}
                />)}
              </ol>
            </div>}
          </ListStateGate>
        </div>
      </div>
    )}</AccountAccessFlow>
    <ChallengeShopsSheet open={shopsOpen} onClose={() => setShopsOpen(false)} lang={lang} container={container} submitted={data?.shopsSubmitted ?? false} onSubmit={challenge.submitShops} />
    <DemoEndSheet open={completed && !endDismissed} onClose={() => setEndDismissed(true)} onAction={() => navigate("/home")} lang={lang} container={container} />
  </div>;
};

export default Challenge;
