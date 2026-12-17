import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { t, type Lang } from "@/lib/i18n";

interface RegistrationWelcomeProps {
  open: boolean;
  onContinue: () => void;
  lang: Lang;
  container?: HTMLElement | null;
}

const RegistrationWelcome = ({ open, onContinue, lang, container }: RegistrationWelcomeProps) => (
  <DialogPrimitive.Root open={open} onOpenChange={value => { if (!value) onContinue(); }}>
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className={cn("inset-0 z-50 bg-km0-blue-900/45", container ? "absolute" : "fixed")} />
      <DialogPrimitive.Content aria-describedby={undefined} className={cn("left-1/2 top-1/2 z-50 flex w-[calc(100%-32px)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-5 rounded-3xl bg-km0-beige-50 p-6 text-center shadow-[var(--shadow-bubble)] outline-none", container ? "absolute" : "fixed")}>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-km0-yellow-500 text-km0-blue-900"><Heart aria-hidden className="h-8 w-8" /></span>
        <DialogPrimitive.Title className="font-brand text-2xl font-black text-km0-blue-800">{t("access.registration_welcome.title", lang)}</DialogPrimitive.Title>
        <Button type="button" variant="bubblePrimary" className="w-full" onClick={onContinue}>{t("access.registration_welcome.continue", lang)}</Button>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export default RegistrationWelcome;