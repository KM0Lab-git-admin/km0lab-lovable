import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import AccessConsent from "@/components/AccessConsent";
import AccessProviderDoors from "@/components/AccessProviderDoors";
import type { SocialNoticeValue } from "@/components/SocialSignInButton";
import { useAccessConsent } from "@/hooks/use-access-consent";
import { cn } from "@/lib/utils";
import { t, type Lang } from "@/lib/i18n";
import type { AccessProvider } from "@/types/access";

export interface AccessDoorChoiceProps {
  lang: Lang;
  providers: AccessProvider[];
  termsAccepted: boolean;
  onTermsChange: (accepted: boolean) => void;
  termsHref: string;
  privacyHref: string;
  busyProvider: AccessProvider | null;
  notice: SocialNoticeValue | null;
  onEmail: () => void;
  onProvider: (provider: AccessProvider) => void;
  banner?: ReactNode;
  invite: ReactNode;
}

const AccessDoorChoice = ({ lang, providers, termsAccepted, onTermsChange, termsHref, privacyHref, busyProvider, notice, onEmail, onProvider, banner, invite }: AccessDoorChoiceProps) => {
  const consent = useAccessConsent(termsAccepted);
  return <div className="flex flex-col gap-2">
    {banner}
    <h1 className="text-center font-brand text-xl text-km0-blue-700">{t("login.title", lang)}</h1>
    <AccessConsent lang={lang} accepted={termsAccepted} onChange={accepted => { onTermsChange(accepted); if (accepted) consent.clearError(); }} termsHref={termsHref} privacyHref={privacyHref} error={consent.error} checkboxRef={consent.checkboxRef} />
    <Button type="button" variant="bubbleSurface" onClick={consent.guard(onEmail)} disabled={busyProvider !== null} aria-disabled={!termsAccepted || undefined} className={cn("h-12 w-full shrink-0 rounded-xl bg-km0-yellow-500 font-ui text-base text-km0-blue-700 hover:bg-km0-yellow-600 disabled:opacity-60", !termsAccepted && "opacity-50")}>{t("access.email.cta", lang)}</Button>
    <AccessProviderDoors lang={lang} providers={providers} busyProvider={busyProvider} ariaDisabled={!termsAccepted} onProvider={provider => consent.guard(() => onProvider(provider))()} notice={notice} />
    {invite}
  </div>;
};
export default AccessDoorChoice;
