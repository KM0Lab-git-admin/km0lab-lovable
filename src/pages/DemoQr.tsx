import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AccountAccessFlow from "@/components/AccountAccessFlow";
import DemoQrCodeSheet from "@/components/DemoQrCodeSheet";
import DemoQrProgress from "@/components/DemoQrProgress";
import DemoQrShopRow from "@/components/DemoQrShopRow";
import DemoVideoSheet from "@/components/DemoVideoSheet";
import ScreenHeader from "@/components/ScreenHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/contexts/LangContext";
import { useDemoQrShops, useDemoVideo } from "@/hooks/use-demo-qr";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { useAuth } from "@/hooks/useAuth";
import { t } from "@/lib/i18n";
import { useAppStore } from "@/stores/useAppStore";
import type { DemoQrShop } from "@/types/demoQr";

const DemoQr = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  const isShowcase = useAppStore(state => state.isShowcase);
  const { user } = useAuth();
  const demo = useDemoQrShops();
  const video = useDemoVideo(false);
  const isAuthed = !!user && !demo.forceGuest;
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [qrShop, setQrShop] = useState<DemoQrShop | null>(null);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [scanError, setScanError] = useState(false);
  const scrollRef = useDragScroll("vertical");

  if (!isShowcase) return <Navigate to="/home" replace />;

  const scan = async (shop: DemoQrShop) => {
    setScanningId(shop.id); setScanError(false);
    try {
      const result = await demo.scan(shop.id);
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
        {demo.loading && <div aria-busy data-testid="demo-qr-loading" className="space-y-3">
          <div className="h-10 animate-pulse rounded-2xl bg-muted" />
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-24 animate-pulse rounded-3xl bg-muted" />)}
        </div>}
        {!demo.loading && demo.error && <div role="alert" className="space-y-2 rounded-3xl bg-card p-4 text-center">
          <p className="font-body text-sm text-destructive">{t("demo.qr.error", lang)}</p>
          <Button type="button" variant="bubbleLink" onClick={demo.reload}>{t("merchants.error.retry", lang)}</Button>
        </div>}
        {!demo.loading && !demo.error && demo.data && <div className="space-y-4">
          <DemoQrProgress scanned={demo.data.scannedCount} total={demo.data.total} lang={lang} />
          {!isAuthed && <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-km0-yellow-500 p-4">
            <p className="font-ui text-sm font-extrabold text-km0-blue-900">{t("demo.qr.guest", lang)}</p>
            <Button type="button" variant="bubbleSecondary" className="min-h-11 px-5 text-sm" onClick={() => access.open("puntos")}>{t("demo.qr.create_account", lang)}</Button>
          </div>}
          {scanError && <p role="alert" className="font-body text-xs text-destructive">{t("demo.qr.scan_error", lang)}</p>}
          <ul className="space-y-3">
            {demo.data.shops.map(shop => <DemoQrShopRow key={shop.id} shop={shop} lang={lang} isAuthed={isAuthed} scanning={scanningId === shop.id} onScan={() => scan(shop)} onShowQr={() => setQrShop(shop)} />)}
          </ul>
          <div className="flex justify-center"><Button type="button" variant="bubbleLink" onClick={video.replay}>{t("demo.video.replay", lang)}</Button></div>
        </div>}
      </div>
    )}</AccountAccessFlow>
    <DemoQrCodeSheet shop={qrShop} lang={lang} container={container} onClose={() => setQrShop(null)} />
    <DemoVideoSheet open={video.open} lang={lang} container={container} onStart={video.close} onSkip={video.close} />
  </div>;
};

export default DemoQr;
