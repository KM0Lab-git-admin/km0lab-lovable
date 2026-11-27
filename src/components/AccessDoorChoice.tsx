import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import SocialSignInButton, { SocialNotice, type SocialNoticeValue } from "@/components/SocialSignInButton";
import { cn } from "@/lib/utils";
import { networkName, t, tf, type Lang } from "@/lib/i18n";
import type { AccessProvider } from "@/types/access";

export interface AccessDoorChoiceProps {
  lang: Lang;
  /** Already ordered for this platform; rendered as received. */
  providers: AccessProvider[];
  termsAccepted: boolean;
  onTermsChange: (accepted: boolean) => void;
  termsHref: string;
  privacyHref: string;
  busyProvider: AccessProvider | null;
  notice: SocialNoticeValue | null;
  onEmail: () => void;
  onProvider: (provider: AccessProvider) => void;
  /** Banners shown above the title (invitation applied…). */
  banner?: ReactNode;
  /** The invitation field, placed at the end. */
  invite: ReactNode;
}

/** Step 1 of access: one consent box, then email or the active networks. */
const AccessDoorChoice = ({
  lang, providers, termsAccepted, onTermsChange, termsHref, privacyHref, busyProvider, notice, onEmail, onProvider, banner, invite,
}: AccessDoorChoiceProps) => {
  const [termsError, setTermsError] = useState(false);
  const checkboxRef = useRef<HTMLButtonElement>(null);
  const checkboxId = useId();
  const errorId = useId();
  const busy = busyProvider !== null;

  const guard = (action: () => void) => () => {
    if (!termsAccepted) {
      setTermsError(true);
      checkboxRef.current?.focus();
      return;
    }
    action();
  };

  return (
    <div className="my-auto flex flex-col gap-2">
      {banner}
      <h1 className="text-center font-brand text-xl text-km0-blue-700">{t("login.title", lang)}</h1>

      <div className={cn("flex flex-col gap-1 rounded-xl p-2 transition-colors", termsError && !termsAccepted && "bg-destructive/10 ring-2 ring-destructive")}>
        <div className="flex items-start gap-2">
          <Checkbox
            ref={checkboxRef}
            id={checkboxId}
            checked={termsAccepted}
            onCheckedChange={(value) => { onTermsChange(value === true); if (value === true) setTermsError(false); }}
            aria-invalid={termsError && !termsAccepted}
            aria-describedby={termsError && !termsAccepted ? errorId : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 rounded-md border-2 border-km0-blue-700"
          />
          <label htmlFor={checkboxId} className="font-body text-sm leading-snug text-km0-blue-800">
            {t("access.terms.before", lang)}
            <a href={termsHref} target="_blank" rel="noopener" className="font-bold underline underline-offset-2">{t("access.terms.link", lang)}</a>
            {t("access.terms.after", lang)}
          </label>
        </div>
        <p className="font-body text-[11px] leading-snug text-muted-foreground">
          {t("access.terms.privacy_before", lang)}
          <a href={privacyHref} target="_blank" rel="noopener" className="font-bold underline underline-offset-2">{t("access.terms.privacy_link", lang)}</a>
          {t("access.terms.privacy_after", lang)}
        </p>
        {termsError && !termsAccepted && (
          <p id={errorId} role="alert" className="font-ui text-xs font-bold text-destructive">{t("access.terms.error", lang)}</p>
        )}
      </div>

      <Button
        type="button"
        variant="bubbleSurface"
        onClick={guard(onEmail)}
        disabled={busy}
        aria-disabled={!termsAccepted || undefined}
        className={cn("h-12 w-full rounded-xl bg-km0-yellow-500 font-ui text-base text-km0-blue-700 hover:bg-km0-yellow-600 disabled:opacity-60", !termsAccepted && "opacity-50")}
      >
        {t("access.email.cta", lang)}
      </Button>

      {providers.length > 0 && (
        <>
          <div className="flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1 bg-km0-blue-700/15" />
            <span className="font-body text-xs text-muted-foreground">{t("access.divider", lang)}</span>
            <div className="h-px flex-1 bg-km0-blue-700/15" />
          </div>
          <div className="flex flex-col gap-2">
            {providers.map((provider) => (
              <SocialSignInButton
                key={provider}
                provider={provider}
                label={tf("access.social.continue", lang, { network: networkName(provider, lang) })}
                loading={busyProvider === provider}
                disabled={busy && busyProvider !== provider}
                ariaDisabled={!termsAccepted}
                onClick={guard(() => onProvider(provider))}
              />
            ))}
          </div>
          {notice && <SocialNotice notice={notice} />}
          <p className="font-body text-[11px] leading-snug text-muted-foreground">{t("access.social.data", lang)}</p>
        </>
      )}

      {invite}
    </div>
  );
};

export default AccessDoorChoice;
