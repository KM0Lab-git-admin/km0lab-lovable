import { useEffect, useRef, useState } from "react";
import { Check, Play } from "lucide-react";
import BubbleSheet from "@/components/BubbleSheet";
import { Button } from "@/components/ui/button";
import { DEMO_VIDEO_URL } from "@/data/demo";
import { t, tf, type Lang, type TKey } from "@/lib/i18n";
import type { Challenge, ChallengeStep, ChallengeStepId } from "@/types/challenge";

interface DemoVideoSheetProps {
  open: boolean;
  lang: Lang;
  container: HTMLElement | null;
  challenge: Challenge | null;
  isAuthed: boolean;
  onStart: () => void;
  onClose: () => void;
}

const STEP_TITLE: Record<ChallengeStepId, TKey> = {
  register: "demo.home.route.step.register",
  shops: "demo.home.route.step.shops",
  friend: "challenge.step.friend",
  business: "challenge.step.business",
};

/** On-demand demo video and the same four-step route shown on Home. */
const DemoVideoSheet = ({ open, lang, container, challenge, isAuthed, onStart, onClose }: DemoVideoSheetProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const resetVideo = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    setPlaying(false);
    setCurrentTime(0);
  };

  const closeSheet = () => {
    resetVideo();
    setError(false);
    onClose();
  };

  useEffect(() => {
    if (!open) {
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setError(false);
    }
  }, [open]);

  const playVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.ended) video.currentTime = 0;
    void video.play().catch(() => setPlaying(false));
  };

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) playVideo();
    else video.pause();
  };

  const stepTitle = (step: ChallengeStep) => tf(STEP_TITLE[step.id], lang, { n: challenge?.shopsTarget ?? 3 });
  const steps = challenge?.steps ?? [];

  return (
    <BubbleSheet open={open} onClose={closeSheet} title={t("demo.video.title", lang)} lang={lang} container={container}
      footer={<div className="flex flex-col items-center gap-1">
        <Button type="button" variant="bubblePrimary" className="w-full" onClick={isAuthed ? closeSheet : () => { resetVideo(); onStart(); }}>
          {t(isAuthed ? "demo.video.continue" : "demo.home.route.start", lang)}
        </Button>
        {!isAuthed && <Button type="button" variant="bubbleLink" className="min-h-11 px-4 text-sm" onClick={closeSheet}>{t("demo.video.not_now", lang)}</Button>}
      </div>}>
      <div className="flex flex-col items-center gap-3">
        <div className="flex w-fit flex-col items-center gap-2">
          <div data-testid="demo-video" className="relative aspect-[9/16] h-[min(34dvh,260px)] overflow-hidden rounded-3xl bg-km0-blue-800 shadow-[var(--shadow-bubble)]">
            {error ? (
              <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
                <p className="font-ui text-sm font-bold text-primary-foreground">{t("demo.video.error", lang)}</p>
                <Button type="button" variant="bubblePrimary" className="min-h-11 px-5 text-sm" onClick={() => { setError(false); setCurrentTime(0); setDuration(0); setRetryKey(key => key + 1); }}>
                  {t("demo.retry", lang)}
                </Button>
              </div>
            ) : (
              <>
                <video
                  key={retryKey}
                  ref={videoRef}
                  src={DEMO_VIDEO_URL}
                  className="h-full w-full object-contain"
                  playsInline
                  preload="metadata"
                  aria-label={t(playing ? "demo.video.pause" : "demo.video.play", lang)}
                  onClick={toggleVideo}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onLoadedMetadata={event => { setDuration(event.currentTarget.duration); setError(false); }}
                  onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
                  onEnded={event => { event.currentTarget.currentTime = 0; setCurrentTime(0); setPlaying(false); }}
                  onError={() => { setError(true); setPlaying(false); }}
                />
                {!playing && <Button type="button" variant="bubbleSurface" size="icon" aria-label={t("demo.video.play", lang)} onClick={playVideo}
                  className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-km0-yellow-500 text-km0-blue-900">
                  <Play aria-hidden className="!h-7 !w-7 fill-current" />
                </Button>}
              </>
            )}
          </div>
          <div role="progressbar" aria-label={t("demo.video.progress", lang)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}
            className="h-1 w-full overflow-hidden rounded-full bg-km0-blue-100">
            <div className="h-full rounded-full bg-km0-yellow-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <ol className="w-full space-y-1">
          {steps.map(step => {
            const done = step.status === "done";
            return (
              <li key={step.id} data-testid={`demo-video-step-${step.id}`} data-status={done ? "done" : "pending"} className="flex min-h-7 items-center gap-2 font-ui text-xs">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${done ? "bg-km0-teal-500 text-primary-foreground" : "bg-km0-blue-50 font-extrabold text-km0-blue-700"}`}>
                  {done ? <Check aria-label={t("challenge.done", lang)} className="h-3 w-3" strokeWidth={3} /> : step.order}
                </span>
                <span className={`min-w-0 flex-1 whitespace-nowrap ${done ? "font-medium text-muted-foreground" : "font-bold text-km0-blue-800"}`}>
                  {step.id === "register" && done ? t("demo.home.route.register_done", lang) : stepTitle(step)}
                </span>
                <span className={`shrink-0 font-extrabold ${done ? "text-km0-teal-700" : "text-km0-yellow-800"}`}>+{step.points}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </BubbleSheet>
  );
};

export default DemoVideoSheet;
