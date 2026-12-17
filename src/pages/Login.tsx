import RegistrationWelcome from "@/components/RegistrationWelcome";
import { useRegistrationWelcome } from "@/hooks/use-registration-welcome";
import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { loginWithProvider, requestOtp } from "@/services/access";
import { useAccessDoors } from "@/hooks/use-access-doors";
import { useLocationContext } from "@/hooks/use-location-context";
import { LEGAL_ROUTES } from "@/data/legalRoutes";
import BrandedFrame from "@/components/BrandedFrame";
import AccessDoorChoice from "@/components/AccessDoorChoice";
import AccessEmailForm, { type AccessEmailError } from "@/components/AccessEmailForm";
import EmailRequestStep from "@/components/EmailRequestStep";
import { Button } from "@/components/ui/button";
import InviteCodeField from "@/components/InviteCodeField";
import PilotFullNotice from "@/components/PilotFullNotice";
import { getAccessNotice } from "@/lib/accessNotice";
import type { SocialNoticeValue } from "@/components/SocialSignInButton";
import { useLang } from "@/contexts/LangContext";
import { isEmailFormat } from "@/lib/email";
import { t, tf, networkName } from "@/lib/i18n";
import type { AccessProvider } from "@/types/access";

type Step = "choose" | "email" | "email-request";
const EMAIL_ERROR_KEYS = { required: "login.error_email", invalid: "access.email.invalid", send_failed: "access.email.send_failed", ip_limited: "access.email.ip_limited", offline: "access.offline" } as const;

/**
 * Single access screen (sign in + sign up). Owns the step, the consent box and
 * the invitation code; the doors are isolated components fed by props.
 */
const Login = () => {
  const navigate = useNavigate();
  const welcome = useRegistrationWelcome();
  const location = useLocation();
  const { postalCode, town } = useLocationContext();
  const [searchParams] = useSearchParams();
  const { lang } = useLang();
  const { providers } = useAccessDoors();
  const urlReference = searchParams.get("ref");

  const [step, setStep] = useState<Step>("choose");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [inviteCode, setInviteCode] = useState(urlReference ?? "");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [emailError, setEmailError] = useState<AccessEmailError | null>(null);
  const [busyProvider, setBusyProvider] = useState<AccessProvider | null>(null);
  const [socialNotice, setSocialNotice] = useState<SocialNoticeValue | null>(null);
  const [pilotFull, setPilotFull] = useState(false);
  const [emailRequestProvider, setEmailRequestProvider] = useState<AccessProvider | null>(null);

  const referralReference = inviteCode.trim() || urlReference;
  const returnTo = searchParams.get("returnTo")
    ?? (location.state?.from?.pathname ? `${location.state.from.pathname}${location.state.from.search ?? ""}` : null)
    ?? (searchParams.get("invite") === "person" ? "/invite" : null);

  const goToEmail = () => { setSocialNotice(null); setStep("email"); };

  const handleProvider = async (provider: AccessProvider) => {
    setSocialNotice(null);
    setBusyProvider(provider);
    const { error, cancelled, registrationWelcome } = await loginWithProvider(provider, { referralReference });
    setBusyProvider(null);
    if (cancelled) return;
    if (error?.code === "pilot_full") { setPilotFull(true); return; }
    if (error?.code === "email_missing") { setEmailError(null); setEmailRequestProvider(provider); setStep("email-request"); return; }
    if (error) { setSocialNotice(getAccessNotice(provider, error, lang)); return; }
    const safeReturnTo = returnTo?.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/home?welcome=1";
    welcome.complete(safeReturnTo, registrationWelcome);
  };

  const handleEmailSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed) { setEmailError("required"); return; }
    if (!isEmailFormat(trimmed)) { setEmailError("invalid"); return; }
    setEmailError(null);
    setSending(true);
    const { error } = await requestOtp(trimmed, { postal_code: postalCode, town });
    setSending(false);
    if (error?.code === "pilot_full") { setPilotFull(true); return; }
    if (error?.code === "ip_limited") { setEmailError("ip_limited"); return; }
    if (error?.code === "offline") { setEmailError("offline"); return; }
    if (error) { setEmailError("send_failed"); return; }
    toast.success(t("login.toast_sent", lang));
    navigate("/check-email", { state: { email: trimmed, mode: "login", returnTo, referralReference } });
  };

  const back = () => {
    if (step !== "choose") { setEmailError(null); setSocialNotice(null); setEmailRequestProvider(null); setStep("choose"); return; }
    navigate(-1);
  };

  if (pilotFull) {
    return (
      <BrandedFrame onBack={() => navigate(-1)} backAriaLabel={t("common.back", lang)}>
        <div className="min-h-full flex flex-col justify-center">
          <PilotFullNotice
            title={t("pilot.full.title", lang)}
            description={t("pilot.full.description", lang)}
            exploreLabel={t("pilot.full.explore", lang)}
            backLabel={t("common.back", lang)}
            onExplore={() => navigate("/home")}
            onBack={() => navigate(-1)}
          />
        </div>
      </BrandedFrame>
    );
  }

  return (
    <BrandedFrame onBack={back} backAriaLabel={t("common.back", lang)}>
      <RegistrationWelcome open={welcome.open} onContinue={welcome.continueToDestination} lang={lang} />
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={step === "email" ? "flex min-h-0 flex-1 flex-col" : "flex flex-1 flex-col"}
      >
        {step === "choose" ? (
          <AccessDoorChoice
            lang={lang}
            providers={providers}
            termsAccepted={termsAccepted}
            onTermsChange={setTermsAccepted}
            termsHref={LEGAL_ROUTES.terms}
            privacyHref={LEGAL_ROUTES.privacy}
            busyProvider={busyProvider}
            notice={socialNotice}
            onEmail={goToEmail}
            onProvider={handleProvider}
            banner={urlReference ? (
              <p className="mx-auto rounded-full bg-km0-teal-100 px-3 py-1 font-ui text-xs font-bold text-km0-teal-700">
                {t("invite.applied", lang)}
              </p>
            ) : undefined}
            invite={(
              <InviteCodeField
                value={inviteCode}
                onChange={setInviteCode}
                initiallyOpen={Boolean(urlReference)}
                toggleLabel={t("login.invite.toggle", lang)}
                label={t("login.invite.label", lang)}
              />
            )}
          />
        ) : step === "email-request" && emailRequestProvider ? (
          <div className="my-auto py-2">
            <EmailRequestStep title={t("access.email_request.title", lang)} reason={tf("access.email_request.reason", lang, { network: networkName(emailRequestProvider, lang) })} emailLabel={t("account.sheet.email", lang)} placeholder={t("login.email_placeholder", lang)} backLabel={t("access.email_request.back", lang)} email={email} error={emailError ? t(EMAIL_ERROR_KEYS[emailError], lang) : null} submitting={sending} onEmailChange={value => { setEmail(value); setEmailError(null); }} onSubmit={handleEmailSubmit} onBack={back}>
              <Button type="submit" variant="bubblePrimary" disabled={sending} className="h-12 w-full">{t(sending ? "login.submitting" : "login.submit", lang)}</Button>
            </EmailRequestStep>
          </div>
        ) : (
          <AccessEmailForm
            lang={lang}
            email={email}
            onEmailChange={(value) => { setEmail(value); if (emailError === "required" || emailError === "invalid") setEmailError(null); }}
            sending={sending}
            error={emailError}
            onSubmit={handleEmailSubmit}
            onChangeMethod={back}
            providers={providers}
            busyProvider={busyProvider}
            socialNotice={socialNotice}
            onProvider={handleProvider}
          />
        )}
      </motion.div>
    </BrandedFrame>
  );
};

export default Login;
