import { useId, useRef, useState, type FormEvent } from "react";
import { Lock, Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import BubbleSheet from "@/components/BubbleSheet";
import AccessConsent from "@/components/AccessConsent";
import AccessProviderDoors from "@/components/AccessProviderDoors";
import InviteCodeField from "@/components/InviteCodeField";
import PilotFullNotice from "@/components/PilotFullNotice";
import PrototypeNote from "@/components/PrototypeNote";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccessDoors } from "@/hooks/use-access-doors";
import { useAccessConsent } from "@/hooks/use-access-consent";
import { useAccessPreview } from "@/hooks/use-access-preview";
import { LEGAL_ROUTES } from "@/data/legalRoutes";
import { getAccessNotice } from "@/lib/accessNotice";
import { isEmailFormat } from "@/lib/email";
import { cn } from "@/lib/utils";
import { t, type Lang } from "@/lib/i18n";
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
  onClose: () => void;
  onContinue: (email: string, referralReference?: string | null) => void;
  onProvider: (provider: AccessProvider, referralReference: string | null) => void;
  onLogin: () => void;
  onExplore: () => void;
}

const AccountAccessSheet = ({ target, lang, container, submitting, error, busyProvider, socialError, pilotFull, onClose, onContinue, onProvider, onLogin, onExplore }: AccountAccessSheetProps) => {
  const [email, setEmail] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [params] = useSearchParams();
  const reference = params.get("ref");
  const [inviteCode, setInviteCode] = useState(reference ?? "");
  const { providers } = useAccessDoors();
  const consent = useAccessConsent(termsAccepted);
  const emailRef = useRef<HTMLInputElement>(null);
  const formId = useId();
  const previewNote = useAccessPreview(lang);
  const busy = submitting || busyProvider !== null;
  const referralReference = inviteCode.trim() || reference;
  const showEmail = () => { emailRef.current?.scrollIntoView({ block: "center" }); emailRef.current?.focus(); };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    consent.guard(() => {
      if (!email.trim() || !isEmailFormat(email.trim())) { setEmailError(t(email.trim() ? "access.email.invalid" : "login.error_email", lang)); showEmail(); return; }
      if (!busy) onContinue(email.trim(), referralReference);
    })();
  };
  return <BubbleSheet open={target !== null} onClose={onClose} title={t("account.sheet.title", lang)} lang={lang} container={container} footer={<>
    {!pilotFull && <Button form={formId} variant="bubblePrimary" type="submit" disabled={busy} aria-disabled={!termsAccepted || undefined} className={cn("h-12 min-h-12 w-full", !termsAccepted && "opacity-50")}>{submitting && <Loader2 aria-hidden className="animate-spin" />}{t(submitting ? "login.submitting" : "access.email.cta", lang)}</Button>}
    <PrototypeNote text={previewNote} />
  </>}>
    {pilotFull ? <PilotFullNotice title={t("pilot.full.title", lang)} description={t("pilot.full.description", lang)} exploreLabel={t("pilot.full.explore", lang)} backLabel={t("common.back", lang)} onExplore={onExplore} onBack={onClose} /> : <div className="flex flex-col gap-2">
      <p className="flex items-start gap-3 rounded-2xl bg-km0-teal-100 p-4 font-ui text-sm font-bold text-km0-teal-800"><Lock aria-hidden className="h-5 w-5 shrink-0" />{t(target === "profile" ? "account.sheet.profile" : target === "rewards" ? "account.sheet.rewards" : "account.sheet.points", lang)}</p>
      <p className="font-body text-sm text-km0-blue-700/70">{t("account.sheet.hint", lang)}</p>
      <AccessConsent lang={lang} accepted={termsAccepted} onChange={accepted => { setTermsAccepted(accepted); if (accepted) consent.clearError(); }} termsHref={LEGAL_ROUTES.terms} privacyHref={LEGAL_ROUTES.privacy} error={consent.error} checkboxRef={consent.checkboxRef} />
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-2">
        <Label htmlFor={`${formId}-email`} className="font-ui font-bold text-km0-blue-800">{t("account.sheet.email", lang)}</Label>
        <Input ref={emailRef} id={`${formId}-email`} type="email" required autoComplete="email" inputMode="email" value={email} onChange={event => { setEmail(event.target.value); setEmailError(null); }} placeholder={t("login.email_placeholder", lang)} className="h-14 rounded-2xl border-2 border-km0-blue-700 bg-card px-4 text-base text-km0-blue-800" />
        {(error || emailError) && <p role="alert" className="font-ui text-sm text-destructive">{error ?? emailError}</p>}
      </form>
      <AccessProviderDoors lang={lang} providers={providers} busyProvider={busyProvider} disabled={submitting} ariaDisabled={!termsAccepted} onProvider={provider => consent.guard(() => onProvider(provider, referralReference))()} notice={socialError ? getAccessNotice(socialError.provider, socialError.error, lang, showEmail) : null} />
      <InviteCodeField value={inviteCode} onChange={setInviteCode} initiallyOpen={Boolean(reference)} toggleLabel={t("login.invite.toggle", lang)} label={t("login.invite.label", lang)} />
      <Button variant="bubbleLink" onClick={onLogin} disabled={busy} className="h-auto whitespace-normal text-center underline underline-offset-4">{t("account.sheet.login", lang)}</Button>
    </div>}
  </BubbleSheet>;
};
export default AccountAccessSheet;
