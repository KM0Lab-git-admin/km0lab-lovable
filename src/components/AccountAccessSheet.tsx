import { useId, useRef, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import BubbleSheet from "@/components/BubbleSheet";
import AccessConsent from "@/components/AccessConsent";
import AccessProviderDoors from "@/components/AccessProviderDoors";
import PilotFullNotice from "@/components/PilotFullNotice";
import EmailRequestStep from "@/components/EmailRequestStep";
import PointsCoin from "@/components/PointsCoin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccessDoors } from "@/hooks/use-access-doors";
import { useAccessConsent } from "@/hooks/use-access-consent";
import { usePointsConfig } from "@/hooks/use-points-config";
import { LEGAL_ROUTES } from "@/data/legalRoutes";
import { getAccessNotice } from "@/lib/accessNotice";
import { isEmailFormat } from "@/lib/email";
import { t, tf, networkName, type Lang } from "@/lib/i18n";
import type { AccessError, AccessProvider } from "@/types/access";
import type { AccountAccessTarget } from "@/types/accountAccess";

interface AccountAccessSheetProps {
  target: AccountAccessTarget | null;
  lang: Lang;
  container: HTMLElement | null;
  submitting: boolean;
  error: string | null;
  busyProvider: AccessProvider | null;
  socialError: { provider: AccessProvider; error: AccessError } | null;
  pilotFull: boolean;
  emailRequestProvider: AccessProvider | null;
  onBackToDoors: () => void;
  onClose: () => void;
  onContinue: (email: string, referralReference?: string | null) => void;
  onProvider: (provider: AccessProvider, referralReference: string | null) => void;
  onLogin: () => void;
  onExplore: () => void;
}

const AccountAccessSheet = ({ target, lang, container, submitting, error, busyProvider, socialError, pilotFull, emailRequestProvider, onBackToDoors, onClose, onContinue, onProvider, onLogin, onExplore }: AccountAccessSheetProps) => {
  const [email, setEmail] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [params] = useSearchParams();
  const reference = params.get("ref");
  const { providers } = useAccessDoors();
  const { signup: welcomePoints } = usePointsConfig();
  const consent = useAccessConsent(termsAccepted);
  const emailRef = useRef<HTMLInputElement>(null);
  const formId = useId();
  const busy = submitting || busyProvider !== null;
  const referralReference = reference;
  const showEmail = () => { emailRef.current?.scrollIntoView({ block: "center" }); emailRef.current?.focus(); };
  const submitEmail = () => {
    if (!email.trim() || !isEmailFormat(email.trim())) { setEmailError(t(email.trim() ? "access.email.invalid" : "login.error_email", lang)); showEmail(); return; }
    if (!busy) onContinue(email.trim(), referralReference);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    consent.guard(submitEmail)();
  };
  const submitButton = !pilotFull ? <Button form={formId} variant="bubblePrimary" type="submit" disabled={busy} aria-disabled={!termsAccepted || undefined} className="h-12 min-h-12 w-full">
    {submitting && <Loader2 aria-hidden className="animate-spin" />}
    {t(submitting ? "login.submitting" : emailRequestProvider ? "login.submit" : "account.sheet.continue", lang)}
  </Button> : null;

  return <BubbleSheet open={target !== null} onClose={onClose} title={t("account.sheet.title", lang)} lang={lang} container={container} footer={emailRequestProvider && !pilotFull ? submitButton : undefined}>
    {pilotFull ? <PilotFullNotice title={t("pilot.full.title", lang)} description={t("pilot.full.description", lang)} exploreLabel={t("pilot.full.explore", lang)} backLabel={t("common.back", lang)} onExplore={onExplore} onBack={onClose} /> : emailRequestProvider ? <EmailRequestStep formId={formId} title={t("access.email_request.title", lang)} reason={tf("access.email_request.reason", lang, { network: networkName(emailRequestProvider, lang) })} emailLabel={t("account.sheet.email", lang)} placeholder={t("login.email_placeholder", lang)} backLabel={t("access.email_request.back", lang)} email={email} error={error ?? emailError} submitting={submitting} onEmailChange={value => { setEmail(value); setEmailError(null); }} onSubmit={submitEmail} onBack={() => { setEmailError(null); onBackToDoors(); }} /> : <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 rounded-2xl bg-km0-yellow-100 p-3">
        <PointsCoin points={welcomePoints} earned />
        <div className="min-w-0">
          <p className="font-ui text-sm font-bold text-km0-blue-800">{tf("account.sheet.welcome", lang, { points: welcomePoints })}</p>
          <p className="font-body text-xs leading-4 text-km0-blue-800/70">{t(target === "profile" ? "account.sheet.profile" : target === "rewards" ? "account.sheet.rewards" : "account.sheet.points", lang)}</p>
        </div>
      </div>
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-2">
        <Label htmlFor={`${formId}-email`} className="font-ui font-bold text-km0-blue-800">{t("account.sheet.email", lang)}</Label>
        <Input ref={emailRef} id={`${formId}-email`} type="email" required autoComplete="email" inputMode="email" value={email} onChange={event => { setEmail(event.target.value); setEmailError(null); }} placeholder={t("login.email_placeholder", lang)} aria-describedby={`${formId}-email-help`} className="h-14 rounded-2xl border-2 border-km0-blue-700 bg-card px-4 text-base text-km0-blue-800" />
        {(error || emailError) && <p role="alert" className="font-ui text-sm text-destructive">{error ?? emailError}</p>}
        <p id={`${formId}-email-help`} className="font-body text-xs leading-4 text-muted-foreground">{t("account.sheet.email_help", lang)}</p>
      </form>
      <div className="flex flex-col gap-2">
        <AccessConsent lang={lang} accepted={termsAccepted} onChange={accepted => { setTermsAccepted(accepted); if (accepted) consent.clearError(); }} termsHref={LEGAL_ROUTES.terms} privacyHref={LEGAL_ROUTES.privacy} error={consent.error} checkboxRef={consent.checkboxRef} />
        {submitButton}
      </div>
      <AccessProviderDoors lang={lang} providers={providers} busyProvider={busyProvider} disabled={submitting} ariaDisabled={!termsAccepted} iconOnly onProvider={provider => consent.guard(() => onProvider(provider, referralReference))()} notice={socialError ? getAccessNotice(socialError.provider, socialError.error, lang) : null} />
      <p className="text-center font-body text-sm font-normal text-km0-blue-800">
        {t("account.sheet.login", lang)}{" "}
        <Button type="button" variant="bubbleLink" onClick={onLogin} disabled={busy} className="h-auto min-h-0 whitespace-normal px-0 py-0 align-baseline font-body text-sm font-normal underline underline-offset-2">{t("account.sheet.login_action", lang)}</Button>
      </p>
    </div>}
  </BubbleSheet>;
};
export default AccountAccessSheet;
