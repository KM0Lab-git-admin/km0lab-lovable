import { LEGAL_CONDITIONS } from "@/data/legalConditions";
import { LEGAL_PRIVACY } from "@/data/legalPrivacy";
import { t, type TKey, type Lang } from "@/lib/i18n";
import type { LegalDocumentContent, LegalDocumentId } from "@/types/legal";

const DOCUMENTS = { conditions: LEGAL_CONDITIONS, privacy: LEGAL_PRIVACY } as const;

/** Local read-only boundary; production can replace latency and delivery without changing the screen. */
export const getLegalDocument = async (id: LegalDocumentId, lang: Lang, previewState?: string | null): Promise<LegalDocumentContent> => {
  await new Promise(resolve => window.setTimeout(resolve, 250));
  if (previewState === "error") throw new Error("legal_document_unavailable");
  if (id === "challenge-rules") return {
    version: "", introduction: [], sections: [{ title: t("challenge.rules", lang), blocks: Array.from({ length: 10 }, (_, index) => ({ type: "paragraph" as const, text: `${index + 1}. ${t(`challenge.gift.rules.clause${index + 1}` as TKey, lang)}` })) }],
  };
  return DOCUMENTS[id][lang];
};
