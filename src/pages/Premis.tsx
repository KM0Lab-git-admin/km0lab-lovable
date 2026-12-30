import { useAccount } from "@/hooks/use-account";
import { redeemReward } from "@/services/redemptions";
import { usePreviewState } from "@/hooks/use-preview-state";
import ScreenStatus from "@/components/ScreenStatus";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, Gift, Package, Store, Tag } from "lucide-react";
import ScreenHeader from "@/components/ScreenHeader";
import RewardCardFrame from "@/components/RewardCardFrame";
import FilterChip from "@/components/FilterChip";
import CategoryFilterMenu from "@/components/CategoryFilterMenu";
import AccountBottomTabs from "@/components/AccountBottomTabs";
import AccountAccessFlow from "@/components/AccountAccessFlow";
import RedeemBalanceOverlay from "@/components/RedeemBalanceOverlay";
import RedeemMerchandiseOverlay from "@/components/RedeemMerchandiseOverlay";
import { useAppStore } from "@/stores/useAppStore";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { usePublicRewards } from "@/hooks/usePublicRewards";
import { useLang } from "@/contexts/LangContext";
import { t, type TKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useShopPromotions } from "@/hooks/use-shop-promotions";
import type { PromotionType, ShopPromotion } from "@/types/comercAdherit";
import type { Reward, RewardCategory } from "@/types/reward";

type TopTab = "rewards" | "promos";
type PromotionFilter = "all" | PromotionType;

const REWARD_FILTER_ORDER: RewardCategory[] = ["experience", "merchandising", "balance", "discount"];
const PROMOTION_FILTER_ORDER: PromotionType[] = ["discount", "two_for_one", "gift", "special_price"];
const CATEGORY_KEY: Record<RewardCategory, TKey> = {
  balance: "rewards.category.balance",
  experience: "rewards.category.experience",
  merchandising: "rewards.category.merchandising",
  discount: "rewards.category.discount",
};
const PROMOTION_FILTER_KEY: Record<PromotionType, TKey> = {
  discount: "rewards.promos.filter.discount",
  two_for_one: "rewards.promos.filter.two_for_one",
  gift: "rewards.promos.filter.gift",
  special_price: "rewards.promos.filter.special_price",
};
const fmt = (n: number) => n.toLocaleString("es-ES");

interface PromoCardProps {
  row: ShopPromotion;
  index: number;
}

const PromoCard = ({ row, index }: PromoCardProps) => {
  const { lang } = useLang();
  const l = lang === "en" ? "es" : lang;
  const condition = row.condicio?.[l] || row.detall[l];
  const image = row.offerImage ?? row.shopImage;

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.28) }}
      className="overflow-hidden rounded-3xl border border-km0-blue-100 bg-card shadow-[var(--shadow-bubble)]"
    >
      <Link
        to={`/merchants/${row.shopId}`}
        data-testid={`offer-card-${row.shopId}-${row.id}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <div className={cn("relative h-[150px] w-full overflow-hidden", row.shopBg ?? "bg-km0-beige-100")}>
          {image ? (
            <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-km0-teal-800">
              <Store size={64} strokeWidth={1.5} aria-hidden />
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-km0-teal-700 px-3 py-1.5 font-brand text-sm font-black leading-none text-primary-foreground">
            {row.etiqueta}
          </span>
        </div>
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-km0-blue-100 bg-card text-km0-teal-800">
              {row.shopImage ? (
                <img src={row.shopImage} alt="" loading="lazy" className="h-full w-full object-contain" />
              ) : (
                <Store size={24} strokeWidth={1.75} aria-hidden />
              )}
            </span>
            <p className="min-w-0 flex-1 break-words font-brand text-base font-black leading-tight text-km0-teal-800">
              {row.shopName}
            </p>
          </div>
          <h3 className="font-brand text-lg font-black leading-tight text-km0-blue-900">{row.titol[l]}</h3>
          {condition && (
            <p className="font-body text-xs leading-snug text-km0-blue-800/70">{condition}</p>
          )}
        </div>
      </Link>
    </motion.article>
  );
};

const Premis = () => {
  const navigate = useNavigate();
  const { lang } = useLang();
  const { user } = useAuth();
  const isAuthed = !!user;
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const account = useAccount();
  const points = account.balance;
  const [redeeming, setRedeeming] = useState<Reward | null>(null);
  const isShowcase = useAppStore(state => state.isShowcase);
  const [searchParams, setSearchParams] = useSearchParams();
  const topTab: TopTab = searchParams.get("tab") === "promos" ? "promos" : "rewards";
  const categoryParam = searchParams.get("category");
  const filter: "all" | RewardCategory = REWARD_FILTER_ORDER.includes(categoryParam as RewardCategory)
    ? categoryParam as RewardCategory
    : "all";
  const { rewards, loading, error, reload } = usePublicRewards();
  const { promotions: promoRows, loading: promosLoading, error: promosError, reload: reloadPromos } = useShopPromotions();
  const scrollRef = useDragScroll("vertical");
  const rewardFiltersRef = useDragScroll("horizontal");
  const categories = REWARD_FILTER_ORDER.filter(category => rewards.some(reward => reward.category === category));
  const filtered = rewards.filter(reward => filter === "all" || reward.category === filter);
  const availablePromotionTypes = PROMOTION_FILTER_ORDER.filter(type => promoRows.some(promotion => promotion.type === type));
  const offerParam = searchParams.get("offer");
  const offerFilter: PromotionFilter = availablePromotionTypes.includes(offerParam as PromotionType)
    ? offerParam as PromotionType
    : "all";
  const filteredPromotions = promoRows.filter(promotion => offerFilter === "all" || promotion.type === offerFilter);
  const preview = usePreviewState(loading, error, filtered.length === 0);
  const promotionPreview = usePreviewState(promosLoading, Boolean(promosError), filteredPromotions.length === 0);

  const updateParam = (key: string, value: string | null) => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  };

  return <AccountAccessFlow isAuthed={isAuthed} container={container}>{access => <><div ref={setContainer} className="relative flex h-full w-full min-h-0 flex-col overflow-hidden bg-km0-beige-50">
    <ScreenHeader title={t("rewards.title", lang)} onBack={() => { if (window.history.state?.idx > 0) navigate(-1); else navigate("/home"); }} backAriaLabel={t("common.back", lang)} />
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
      {isAuthed && <>
        <p className="mb-3 font-ui text-sm font-bold text-km0-blue-800">{t("rewards.balance_label", lang).replace("{n}", fmt(points))}</p>
        <p className="mb-3 font-body text-[11px] text-muted-foreground">{t("account.demo", lang)}</p>
      </>}
      <div role="tablist" aria-label={t("rewards.tabs.aria", lang)} className="mb-4 grid grid-cols-2 gap-1 rounded-3xl bg-card p-1.5 shadow-[var(--shadow-bubble)]">
        <Button
          type="button"
          role="tab"
          aria-selected={topTab === "rewards"}
          data-testid="rewards-tab-rewards"
          variant="bubbleSurface"
          onClick={() => updateParam("tab", null)}
          className={cn(
            "h-auto min-h-[68px] w-full justify-start gap-2.5 rounded-2xl px-3 py-2 text-left",
            topTab === "rewards" ? "bg-km0-yellow-500 text-km0-blue-900 shadow-sm" : "bg-card text-muted-foreground",
          )}
        >
          <Gift className="!h-6 !w-6 shrink-0" strokeWidth={1.9} aria-hidden />
          <span className="min-w-0">
            <span className="block font-brand text-base font-black leading-tight">{t("rewards.tab.rewards", lang)}</span>
            <span className="mt-0.5 block font-body text-[11px] leading-tight">{t("rewards.tab.rewards_hint", lang)}</span>
          </span>
        </Button>
        <Button
          type="button"
          role="tab"
          aria-selected={topTab === "promos"}
          data-testid="rewards-tab-promos"
          variant="bubbleSurface"
          onClick={() => updateParam("tab", "promos")}
          className={cn(
            "h-auto min-h-[68px] w-full justify-start gap-2.5 rounded-2xl px-3 py-2 text-left",
            topTab === "promos" ? "bg-km0-teal-700 text-primary-foreground shadow-sm" : "bg-card text-muted-foreground",
          )}
        >
          <Tag className="!h-6 !w-6 shrink-0" strokeWidth={1.9} aria-hidden />
          <span className="min-w-0">
            <span className="block font-brand text-base font-black leading-tight">{t("rewards.tab.promos", lang)}</span>
            <span className="mt-0.5 block font-body text-[11px] leading-tight">{t("rewards.tab.promos_hint", lang)}</span>
          </span>
        </Button>
      </div>
      {topTab === "rewards" ? <>
        <p className="mb-3 font-body text-sm leading-relaxed text-km0-blue-800">
          <strong className="font-bold text-km0-blue-900">{t("rewards.subtitle_title", lang)}</strong>{" "}
          {t("rewards.subtitle", lang)}
        </p>
        <div ref={rewardFiltersRef} data-testid="rewards-filters" className="mb-4 flex gap-2 overflow-x-auto pb-1 touch-pan-x">
          <div className="shrink-0"><FilterChip active={filter === "all"} onClick={() => updateParam("category", null)} label={t("rewards.filter_all", lang)} className="whitespace-nowrap" /></div>
          {categories.map(category => <div key={category} className="shrink-0"><FilterChip active={filter === category} onClick={() => updateParam("category", category)} label={t(CATEGORY_KEY[category], lang)} className="whitespace-nowrap" /></div>)}
        </div>
        {isShowcase && <div role="note" data-testid="rewards-demo-notice" className="mb-4 flex items-start gap-2 rounded-2xl bg-km0-yellow-100 px-4 py-3 text-km0-yellow-900">
          <Eye size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p className="font-body text-xs leading-relaxed">{t("rewards.demo.notice", lang)}</p>
        </div>}
        {preview.state !== "ready" ? <ScreenStatus state={preview.state} emptyKey="rewards.empty" onRetry={() => preview.retry(reload)} />
          : <div className="flex flex-col gap-4">{filtered.map(reward => {
            const available = reward.status === "active" && reward.stock !== 0;
            const missing = Math.max(0, reward.costPoints - points);
            const label = !available ? "rewards.status.sold_out" : !isAuthed ? "rewards.cta.locked_guest" : missing ? "rewards.status.missing_points" : "rewards.cta.redeem";
            return <RewardCardFrame key={reward.id} title={reward.title} description={reward.description} kind={reward.kind} imageUrl={reward.imageUrl} points={reward.costPoints} artworkClassName="h-40" imageClassName="p-0">
              <p className="flex items-center gap-1.5 font-ui text-xs font-bold text-km0-blue-800">
                <Package size={14} className="shrink-0" aria-hidden />
                {reward.stock === null ? t("rewards.stock_unlimited", lang) : t("rewards.stock_units", lang).replace("{n}", String(reward.stock))}
              </p>
              {!isShowcase && <Button variant="bubblePrimary" disabled={!available || (isAuthed && (missing > 0 || account.loading || !!account.error))} onClick={() => !isAuthed ? access.open("rewards") : setRedeeming(reward)} className="h-auto min-h-11 whitespace-normal">{t(label, lang).replace("{n}", fmt(missing))}</Button>}
            </RewardCardFrame>;
          })}</div>}
      </> : <>
        <p className="mb-3 font-body text-sm leading-relaxed text-km0-blue-800">
          <strong className="font-bold text-km0-blue-900">{t("rewards.promos.info_title", lang)}</strong>{" "}
          {t("rewards.promos.info", lang)}
        </p>
        <div data-testid="promotion-filters" className="mb-4">
          <CategoryFilterMenu
            title={t("rewards.promos.filter.title", lang)}
            allOption={{ key: "all", label: t("rewards.promos.filter.all", lang), icon: <Tag size={18} aria-hidden /> }}
            options={availablePromotionTypes.map(type => ({ key: type, label: t(PROMOTION_FILTER_KEY[type], lang), icon: <Tag size={18} aria-hidden /> }))}
            selected={offerFilter === "all" ? [] : [offerFilter]}
            onToggle={type => updateParam("offer", type)}
            onClear={() => updateParam("offer", null)}
            showSummary
            separateAll
          />
        </div>
        {promotionPreview.state !== "ready" ? <ScreenStatus state={promotionPreview.state} emptyKey="rewards.promos.empty" onRetry={() => promotionPreview.retry(reloadPromos)} />
          : <div className="flex flex-col gap-4">{filteredPromotions.map((row, index) => <PromoCard key={`${row.shopId}-${row.id}`} row={row} index={index} />)}</div>}
      </>}
    </div>
    <AccountBottomTabs activeTab={null} isAuthed={isAuthed} onLogin={access.open} onHome={() => navigate("/home")} onActions={() => navigate("/points-actions")} onPoints={() => navigate("/points-history")} onRewards={() => navigate("/redeemed-rewards")} onProfile={() => navigate("/profile")} />
    {redeeming && (redeeming.category === "balance" ? <RedeemBalanceOverlay reward={redeeming} currentPoints={points} container={container} onClose={() => setRedeeming(null)} onConfirmed={() => redeemReward(redeeming)} /> : <RedeemMerchandiseOverlay reward={redeeming} currentPoints={points} container={container} onClose={() => setRedeeming(null)} onConfirmed={pickupShop => redeemReward(redeeming, pickupShop)} />)}
  </div></>}</AccountAccessFlow>;
};
export default Premis;
