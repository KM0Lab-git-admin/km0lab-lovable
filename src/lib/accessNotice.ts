import { networkName, t, tf, type Lang } from "@/lib/i18n";
import type { AccessError, AccessProvider } from "@/types/access";

export const getAccessNotice = (provider: AccessProvider, error: AccessError, lang: Lang, onEmail: () => void) => {
  const network = networkName(provider, lang);
  const tone = "error" as const;
  if (error.code === "email_missing") return { tone, message: tf("access.social.email_missing", lang, { network }), action: { label: t("access.social.email_missing_cta", lang), onClick: onEmail } };
  if (error.code === "offline") return { tone, message: t("access.offline", lang) };
  return { tone, message: tf("access.social.failed", lang, { network }) };
};