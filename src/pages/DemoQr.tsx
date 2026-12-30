import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AccountAccessFlow from "@/components/AccountAccessFlow";
import DemoQrCodeSheet from "@/components/DemoQrCodeSheet";
import DemoQrProgress from "@/components/DemoQrProgress";
import DemoQrShopRow from "@/components/DemoQrShopRow";
import ListStateGate from "@/components/ListStateGate";
import DemoVideoSheet from "@/components/DemoVideoSheet";
import ScreenHeader from "@/components/ScreenHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/contexts/LangContext";
import { useChallenge } from "@/hooks/use-challenge";
import { useDemoVideo } from "@/hooks/use-demo-qr";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { t } from "@/lib/i18n";
import { useAppStore } from "@/stores/useAppStore";
import type { DemoQrShop } from "@/types/demoQr";

const DemoQr = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const isShowcase = useAppStore(state => state.isShowcase);
  const demo = useChallenge();
  const video = useDemoVideo(false);
  const isAuthed = demo.isAuthed;
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [qrShop, setQrShop] = useState<DemoQrShop | null>(null);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [scanError, setScanError] = useState(false);
  const scrollRef = useDragScroll("vertical");

  if (!isShowcase) return <Navigate to="/home" replace />;

  const scan = async (shop: DemoQrShop) => {
    setScanningId(shop.id); setScanError(false);
    try {
      const result = await demo.scanShop(shop.id);
      navigate("/scanner/success", { state: result });
    } catch {
      setScanError(true);
    } finally {
      setScanningId(null);
    }
  };

  return <div ref={setContainer} className="relative flex h-full w-full flex-col overflow-hidden bg-km0-beige-50">
    <ScreenHeader title={t("demo.qr.title", lang)} onBack={() => navigate("/home")} backAriaLabel={t("common.back", lang)} />
    <AccountAccessFlow isAuthed={isAuthed} container={container}>{access => (
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-7 pt-4">
        <ListStateGate loading={demo.loading} error={demo.error} errorText={t("demo.qr.error", lang)} retryLabel={t("merchants.error.retry", lang)} onRetry={demo.reload} loadingTestId="demo-qr-loading">
        {demo.data && <div className="space-y-4">
          <DemoQrProgress scanned={demo.data.shopsScanned} total={demo.data.shopsTarget} lang={lang} />
          {!isAuthed && <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-km0-yellow-500 p-4">
            <p className="font-ui text-sm font-extrabold text-km0-blue-900">{t("demo.qr.guest", lang)}</p>
            <Button type="button" variant="bubbleSecondary" className="min-h-11 px-5 text-sm" onClick={() => access.open("puntos")}>{t("demo.qr.create_account", lang)}</Button>
          </div>}
          {scanError && <p role="alert" className="font-body text-xs text-destructive">{t("demo.qr.scan_error", lang)}</p>}
          <ul className="space-y-3">
            {demo.data.shops.map(shop => <DemoQrShopRow key={shop.id} shop={shop} lang={lang} isAuthed={isAuthed && !scanningId} scanning={scanningId === shop.id} onScan={() => scan(shop)} onShowQr={() => setQrShop(shop)} />)}
          </ul>
          <div className="flex justify-center"><Button type="button" variant="bubbleLink" onClick={video.replay}>{t("demo.video.replay", lang)}</Button></div>
        </div>}
        </ListStateGate>
      </div>
    )}</AccountAccessFlow>
    <DemoQrCodeSheet shop={qrShop} lang={lang} container={container} onClose={() => setQrShop(null)} />
    <DemoVideoSheet open={video.open} lang={lang} container={container} challenge={demo.data} isAuthed={isAuthed} onStart={() => { video.close(); navigate("/login"); }} onClose={video.close} />
  </div>;
};

export default DemoQr;
