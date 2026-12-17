import type { ReactNode } from "react";
import BubbleSheet from "@/components/BubbleSheet";
import MerchandiseRedemptionFlow, { type MerchandiseRedemptionFlowProps } from "@/components/MerchandiseRedemptionFlow";
import { useLang } from "@/contexts/LangContext";

interface GiftRequestOverlayProps {
  mode: "gift";
  container?: HTMLElement | null;
  onClose: () => void;
  title: string;
  children: ReactNode;
}
export type RedeemMerchandiseOverlayProps = MerchandiseRedemptionFlowProps | GiftRequestOverlayProps;
/** Shares the merchandise host without applying redemption or pickup rules to a free gift. */
const RedeemMerchandiseOverlay = (props: RedeemMerchandiseOverlayProps) => {
  const { lang } = useLang();
  if ("mode" in props) return <BubbleSheet fullScreen open title={props.title} container={props.container} onClose={props.onClose} lang={lang}>{props.children}</BubbleSheet>;
  return <MerchandiseRedemptionFlow {...props} />;
};
export default RedeemMerchandiseOverlay;
