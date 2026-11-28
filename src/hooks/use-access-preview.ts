import { getAccessPreviewCode } from "@/services/access";
import { tf, type Lang } from "@/lib/i18n";
export const useAccessPreview = (lang: Lang): string => tf("access.preview.note", lang, { code: getAccessPreviewCode() });