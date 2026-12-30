import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BubbleSheet from "@/components/BubbleSheet";
import ChallengeShopSuggestions from "@/components/ChallengeShopSuggestions";
import DemoQrShopRow from "@/components/DemoQrShopRow";
import DemoQrCodeSheet from "@/components/DemoQrCodeSheet";
import DemoQrProgress from "@/components/DemoQrProgress";
import { t, type Lang } from "@/lib/i18n";
import type { Challenge, ChallengeVariant } from "@/types/challenge";
import type { DemoQrShop, DemoQrScanResult } from "@/types/demoQr";

interface ChallengeShopsSheetProps {
  open: boolean; onClose: () => void; container: HTMLElement | null; lang: Lang;
  variant: ChallengeVariant; data: Challenge | null; isAuthed: boolean;
  onSubmit: (names: string[]) => Promise<void>;
  onScan: (id: string) => Promise<DemoQrScanResult>;
}
const ChallengeShopsSheet = ({ open, onClose, container, lang, variant, data, isAuthed, onSubmit, onScan }: ChallengeShopsSheetProps) => {
  const navigate = useNavigate();
  const [qrShop, setQrShop] = useState<DemoQrShop | null>(null);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const scan = async (shop: DemoQrShop) => {
    setScanningId(shop.id); setError(false);
    try { const result = await onScan(shop.id); navigate("/scanner/success", { state: result }); }
    catch { setError(true); }
    finally { setScanningId(null); }
  };
  return <>
    <BubbleSheet open={open && !qrShop} onClose={onClose} container={container} lang={lang} title={t(variant === "a" ? "challenge.shops.title" : "challenge.step.shops_scan", lang)}>
      {variant === "a" ? <ChallengeShopSuggestions lang={lang} submitted={data?.shopsSubmitted ?? false} onSubmit={onSubmit} /> : data && <div className="space-y-4">
        <DemoQrProgress scanned={data.shopsScanned} total={data.shopsTarget} lang={lang} />
        {error && <p role="alert" className="font-ui text-sm text-destructive">{t("demo.qr.scan_error", lang)}</p>}
        {data.shops.length === 0 && <p role="status" className="font-ui text-sm text-km0-blue-900">{t("challenge.shops.upcoming", lang)}</p>}
        <ul className="space-y-3">{data.shops.map(shop => <DemoQrShopRow key={shop.id} shop={shop} lang={lang} isAuthed={isAuthed && !scanningId} scanning={scanningId === shop.id} onScan={() => scan(shop)} onShowQr={() => setQrShop(shop)} />)}</ul>
      </div>}
    </BubbleSheet>
    <DemoQrCodeSheet shop={qrShop} lang={lang} container={container} onClose={() => setQrShop(null)} />
  </>;
};
export default ChallengeShopsSheet;
