import { Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChallengeStepRowProps {
  stepId: string;
  order: number;
  title: string;
  pointsLabel: string;
  done: boolean;
  doneLabel: string;
  /** Extra line under the title, such as the invited-friend wait. */
  hint?: string;
  /** Shown instead of the action while the step needs an account. */
  lockedLabel?: string;
  action?: { label: string; onClick: () => void; primary?: boolean };
}

const ChallengeStepRow = ({ stepId, order, title, pointsLabel, done, doneLabel, hint, lockedLabel, action }: ChallengeStepRowProps) => (
  <li data-testid={`challenge-step-${stepId}`} aria-disabled={lockedLabel ? true : undefined} className="rounded-3xl bg-card p-3 shadow-[var(--shadow-bubble)]">
    <div className={cn("flex items-center gap-3", lockedLabel && "opacity-50")}>
      {done
        ? <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-km0-yellow-500 text-km0-blue-900"><Check aria-label={doneLabel} className="!h-5 !w-5" strokeWidth={3} /></span>
        : <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-km0-beige-100 font-brand text-lg font-black text-km0-blue-800">{order}</span>}
      <div className="min-w-0 flex-1">
        <p className="break-words font-ui text-sm font-extrabold text-km0-blue-800">{title}</p>
        <p className="font-body text-xs text-muted-foreground">{pointsLabel}</p>
      </div>
    </div>
    {hint && <p role="status" className="mt-3 flex items-start gap-2 font-ui text-sm font-medium text-km0-blue-900"><Clock aria-hidden className="mt-0.5 h-5 w-5 shrink-0" /><span>{hint}</span></p>}
    {lockedLabel
      ? <p className="mt-2 font-ui text-xs font-bold text-muted-foreground">{lockedLabel}</p>
      : action && <div className="mt-3 flex justify-end">
        <Button type="button" variant={action.primary ? "bubblePrimary" : "bubbleTertiary"} onClick={action.onClick} className="min-h-11 px-5 text-sm">{action.label}</Button>
      </div>}
  </li>
);

export default ChallengeStepRow;
