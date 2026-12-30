import { Check, CirclePlay, Play, QrCode, Share2, Trophy, type LucideIcon } from "lucide-react";
import DemoQrProgress from "@/components/DemoQrProgress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { t, tf, type Lang, type TKey } from "@/lib/i18n";
import type { Challenge, ChallengeStep, ChallengeStepId } from "@/types/challenge";

interface DemoRouteCardProps {
  challenge: Challenge;
  isAuthed: boolean;
  lang: Lang;
  onVideo: () => void;
  onStart: () => void;
  onLogin: () => void;
  onScan: () => void;
  onInviteFriend: () => void;
  onInviteBusiness: () => void;
  onFinish: () => void;
}

const TITLE: Record<ChallengeStepId, TKey> = {
  register: "demo.home.route.step.register", shops: "demo.home.route.step.shops", friend: "challenge.step.friend", business: "challenge.step.business",
};
const GUEST_HINT: Record<ChallengeStepId, TKey> = {
  register: "demo.home.route.step.register_hint", shops: "demo.home.route.step.shops_hint", friend: "demo.home.route.step.invite_hint", business: "demo.home.route.step.invite_hint",
};

const StepNumber = ({ order }: { order: number }) => (
  <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-km0-blue-50 font-ui text-sm font-extrabold text-km0-blue-700">{order}</span>
);

/** Demo-only Home block: explains the route to guests and tracks it for registered visitors. */
const DemoRouteCard = ({ challenge, isAuthed, lang, onVideo, onStart, onLogin, onScan, onInviteFriend, onInviteBusiness, onFinish }: DemoRouteCardProps) => {
  const completed = challenge.total > 0 && challenge.doneCount === challenge.total;
  const nextId = challenge.steps.find(step => step.status !== "done")?.id;
  const title = (step: ChallengeStep) => tf(TITLE[step.id], lang, { n: challenge.shopsTarget });
  const actions: Record<Exclude<ChallengeStepId, "register">, { label: TKey; icon: LucideIcon; onClick: () => void }> = {
    shops: { label: "demo.home.route.scan", icon: QrCode, onClick: onScan },
    friend: { label: "demo.home.route.invite", icon: Share2, onClick: onInviteFriend },
    business: { label: "demo.home.route.invite", icon: Share2, onClick: onInviteBusiness },
  };

  const guestRow = (step: ChallengeStep) => (
    <li key={step.id} data-testid={`demo-route-step-${step.id}`} className="flex items-center gap-3 border-b border-km0-beige-200 py-2.5 last:border-b-0">
      <StepNumber order={step.order} />
      <div className="min-w-0 flex-1">
        <p className="break-words font-ui text-sm font-bold text-km0-blue-800">{title(step)}</p>
        <p className="font-body text-xs text-muted-foreground">{t(GUEST_HINT[step.id], lang)}</p>
      </div>
      <span className="shrink-0 font-ui text-sm font-extrabold text-km0-yellow-800">+{step.points}</span>
    </li>
  );

  const authedRow = (step: ChallengeStep) => {
    if (step.status === "done") return (
      <li key={step.id} data-testid={`demo-route-step-${step.id}`} data-status="done" className="flex items-center gap-3 border-b border-km0-beige-200 px-2 py-2.5 last:border-b-0">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-km0-teal-500 text-primary-foreground"><Check aria-label={t("challenge.done", lang)} className="h-4 w-4" strokeWidth={3} /></span>
        <p className="min-w-0 flex-1 break-words font-ui text-sm font-medium text-muted-foreground">{step.id === "register" ? t("demo.home.route.register_done", lang) : title(step)}</p>
        <span className="shrink-0 font-ui text-sm font-extrabold text-km0-teal-700">+{step.points}</span>
      </li>
    );
    const isNext = step.id === nextId;
    const action = step.id === "register" ? null : actions[step.id];
    const Icon = action?.icon;
    return (
      <li key={step.id} data-testid={`demo-route-step-${step.id}`} data-status={isNext ? "next" : "pending"}
        className={cn("flex items-center gap-3 px-2 py-2.5", isNext ? "rounded-2xl bg-km0-yellow-100" : "border-b border-km0-beige-200 last:border-b-0")}>
        <StepNumber order={step.order} />
        <div className="min-w-0 flex-1">
          <p className="break-words font-ui text-sm font-bold text-km0-blue-800">{title(step)}</p>
          <p className="font-body text-xs text-muted-foreground">{step.id === "shops"
            ? tf("demo.home.route.shops_progress", lang, { count: challenge.shopsScanned, total: challenge.shopsTarget, points: challenge.shopsTarget ? step.points / challenge.shopsTarget : step.points })
            : tf("challenge.points", lang, { points: step.points })}</p>
        </div>
        {action && Icon && <Button type="button" variant={isNext ? "bubblePrimary" : "bubbleSurface"} onClick={action.onClick}
          className={cn("h-auto min-h-11 shrink-0 gap-1.5 rounded-full px-3.5 text-sm", !isNext && "border-2 border-km0-blue-100 bg-card font-ui font-bold text-km0-blue-700")}>
          <Icon aria-hidden />{t(action.label, lang)}
        </Button>}
      </li>
    );
  };

  return (
    <section data-testid="demo-route" data-state={isAuthed ? "registered" : "guest"} className="flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-[var(--shadow-bubble)]">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-km0-yellow-500 text-km0-blue-900"><Trophy aria-hidden size={22} /></span>
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="font-brand text-lg font-black leading-tight text-km0-blue-800">{isAuthed
            ? `${t("demo.home.route.mine", lang)} · ${tf("demo.qr.progress", lang, { count: challenge.doneCount, total: challenge.total })}`
            : t("demo.home.route.title", lang)}</h2>
          {isAuthed && <DemoQrProgress scanned={challenge.doneCount} total={challenge.total} lang={lang} showLabel={false} />}
          <p className="font-body text-xs text-muted-foreground">{isAuthed
            ? tf("challenge.points_progress", lang, { earned: challenge.earnedPoints, max: challenge.maxPoints })
            : tf("demo.home.route.summary", lang, { steps: challenge.total, points: challenge.maxPoints })}</p>
        </div>
      </div>

      {!isAuthed && <Button type="button" variant="bubbleSurface" data-testid="demo-route-video" onClick={onVideo}
        className="h-auto w-full justify-start gap-3 whitespace-normal rounded-2xl bg-km0-blue-800 p-3 text-left text-primary-foreground">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-km0-yellow-500 text-km0-blue-900"><Play aria-hidden className="fill-current" /></span>
        <span className="min-w-0">
          <span className="block font-ui text-sm font-extrabold">{t("demo.home.route.video_title", lang)}</span>
          <span className="block font-body text-xs font-normal">{t("demo.home.route.video_text", lang)}</span>
        </span>
      </Button>}

      <ol>{challenge.steps.map(isAuthed ? authedRow : guestRow)}</ol>

      <p className="text-center font-body text-xs text-muted-foreground">{t("demo.home.route.note", lang)}</p>

      {!isAuthed && <>
        <Button type="button" variant="bubblePrimary" onClick={onStart} className="w-full">{t("demo.home.route.start", lang)}</Button>
        <p className="text-center font-ui text-xs text-km0-blue-700">{t("demo.home.route.mini", lang)}</p>
        <Button type="button" variant="bubbleLink" onClick={onLogin} className="h-auto self-center whitespace-normal px-1 text-sm underline underline-offset-4">{t("demo.home.route.login", lang)}</Button>
      </>}
      {isAuthed && completed && <Button type="button" variant="bubblePrimary" data-testid="demo-route-finish" onClick={onFinish} className="h-auto w-full whitespace-normal">{t("demo.end.title", lang)}</Button>}
      {isAuthed && <Button type="button" variant="bubbleLink" onClick={onVideo} className="h-auto self-center whitespace-normal px-1 text-sm"><CirclePlay aria-hidden />{t("demo.home.route.video_again", lang)}</Button>}
    </section>
  );
};

export default DemoRouteCard;
