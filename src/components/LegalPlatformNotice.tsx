import { useLang } from "@/contexts/LangContext";
import { t } from "@/lib/i18n";

/** Hosting disclosures for this published preview, separate from the approved policy text. */
const LegalPlatformNotice = () => {
  const { lang } = useLang();
  return <aside aria-labelledby="legal-platform-notice" className="mt-10 border-t-2 border-km0-blue-700/15 pt-6">
    <h2 id="legal-platform-notice" className="font-brand text-lg font-black leading-7 text-km0-blue-900">{t("legal.platform.title", lang)}</h2>
    <div className="mt-3 space-y-3 font-body text-sm leading-6 text-km0-blue-800/80">
      <p>{t("legal.platform.analytics_intro", lang)} <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">{t("legal.platform.lovable_link", lang)}</a>{t("legal.platform.analytics_intro_end", lang)}</p>
      <p>{t("legal.platform.analytics_privacy", lang)}</p>
      <p>{t("legal.platform.analytics_records", lang)}</p>
      <p>{t("legal.platform.analytics_clicks", lang)}</p>
      <p>{t("legal.platform.analytics_basic", lang)}</p>
      <p>{t("legal.platform.analytics_retention", lang)}</p>
      <p>{t("legal.platform.hosting_cookie", lang)}</p>
    </div>
  </aside>;
};

export default LegalPlatformNotice;
