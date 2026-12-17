import * as DialogPrimitive from "@radix-ui/react-dialog";
import LegalDocument from "@/pages/LegalDocument";
import { Button } from "@/components/ui/button";
import { t, type Lang } from "@/lib/i18n";
import type { LegalDocumentId } from "@/types/legal";
interface ChallengeLegalSheetProps { documentId: LegalDocumentId | null; onClose: () => void; onPrivacy: () => void; lang: Lang; container: HTMLElement | null; }
const ChallengeLegalSheet = ({ documentId, onClose, onPrivacy, lang, container }: ChallengeLegalSheetProps) => <DialogPrimitive.Root open={!!documentId} onOpenChange={open => { if (!open) onClose(); }}>
  <DialogPrimitive.Portal container={container}>
    <DialogPrimitive.Overlay className="absolute inset-0 z-[60] bg-km0-blue-900/45" />
    <DialogPrimitive.Content aria-describedby={undefined} className="absolute inset-0 z-[70] flex h-full w-full flex-col overflow-hidden bg-km0-beige-50 outline-none">
      <DialogPrimitive.Title className="sr-only">{t(documentId === "privacy" ? "legal.privacy.title" : "challenge.gift.rules.title", lang)}</DialogPrimitive.Title>
      {documentId && <LegalDocument documentId={documentId} onBack={onClose} footer={documentId === "challenge-rules" ? <div className="px-5 pb-6"><Button variant="bubbleLink" onClick={onPrivacy} className="whitespace-normal text-left underline">{t("challenge.gift.privacy_link", lang)}</Button></div> : undefined} />}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
</DialogPrimitive.Root>;
export default ChallengeLegalSheet;
