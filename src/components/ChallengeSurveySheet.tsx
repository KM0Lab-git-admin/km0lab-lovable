import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";
import ChallengeSurveyForm from "@/components/ChallengeSurveyForm";
import ListStateGate from "@/components/ListStateGate";
import { Button } from "@/components/ui/button";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { t, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { SurveyAnswers } from "@/types/survey";
interface ChallengeSurveySheetProps {
  open: boolean; onClose: () => void; container: HTMLElement | null; lang: Lang;
  sent: boolean; loading: boolean; error: string | null; submitting: boolean;
  onRetry: () => void; onSubmit: (answers: SurveyAnswers) => Promise<unknown>;
}
const ChallengeSurveySheet = ({ open, onClose, container, lang, sent, loading, error, submitting, onRetry, onSubmit }: ChallengeSurveySheetProps) => {
  const scrollRef = useDragScroll("vertical");
  return <DialogPrimitive.Root open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className={cn("inset-0 z-40 bg-km0-blue-900/45", container ? "absolute" : "fixed")} />
      <DialogPrimitive.Content aria-describedby={undefined} className={cn("inset-0 z-50 mx-auto flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-km0-beige-50 outline-none", container ? "absolute" : "fixed")}>
        <header className="flex shrink-0 items-center justify-between gap-3 bg-km0-yellow-500 px-4 py-3">
          <DialogPrimitive.Title className="font-brand text-xl font-black text-km0-blue-900">{t("challenge.step.survey", lang)}</DialogPrimitive.Title>
          <DialogPrimitive.Close asChild><Button variant="bubbleSurface" size="icon" aria-label={t("common.close", lang)} className="h-11 w-11 shrink-0 rounded-full bg-card"><X aria-hidden className="h-6 w-6" /></Button></DialogPrimitive.Close>
        </header>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4">
          <ListStateGate loading={loading} error={!!error} errorText={t("challenge.survey.error", lang)} retryLabel={t("merchants.error.retry", lang)} onRetry={onRetry} loadingTestId="survey-loading">
            {sent ? <div role="status" className="flex min-h-full flex-col items-center justify-center gap-4 rounded-3xl bg-card p-6 text-center text-km0-blue-900">
              <Check aria-hidden className="h-12 w-12 rounded-full bg-km0-yellow-500 p-2" />
              <p className="font-brand text-2xl font-black">{t("challenge.survey.thanks", lang)}</p>
              <p className="font-ui font-bold">{t("challenge.survey.earned", lang)}</p>
            </div> : <ChallengeSurveyForm lang={lang} submitting={submitting} onSubmit={onSubmit} />}
          </ListStateGate>
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
};
export default ChallengeSurveySheet;
