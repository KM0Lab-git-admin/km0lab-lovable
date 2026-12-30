import { useState } from "react";
import { Gift, Ticket, ShoppingBag, Percent } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RewardKind } from "@/types/reward";

const ICONS = { voucher: Gift, ticket: Ticket, product: ShoppingBag, discount: Percent };
const BACKGROUNDS: Record<RewardKind, string> = {
  voucher: "bg-km0-yellow-100", ticket: "bg-km0-teal-100",
  product: "bg-km0-coral-50", discount: "bg-km0-blue-100",
};

interface RewardArtworkProps {
  kind: RewardKind;
  imageUrl?: string | null;
  className?: string;
  imageClassName?: string;
}

const RewardArtwork = ({ kind, imageUrl, className, imageClassName }: RewardArtworkProps) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const Icon = ICONS[kind];
  return <div className={cn("flex h-36 w-full items-center justify-center overflow-hidden", BACKGROUNDS[kind], className)}>
    {imageUrl && failedUrl !== imageUrl
      ? <img src={imageUrl} alt="" loading="lazy" onError={() => setFailedUrl(imageUrl)} className={cn("h-full w-full object-contain p-4", imageClassName)} />
      : <Icon size={48} strokeWidth={1.8} className="text-km0-blue-800" aria-hidden />}
  </div>;
};

export default RewardArtwork;