import { useAccount } from "@/hooks/use-account";
import { useLocationContext } from "@/hooks/use-location-context";
import { usePointsConfig } from "@/hooks/use-points-config";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useNotifications } from "@/hooks/useNotifications";
import { useLang } from "@/contexts/LangContext";
import { t, tf } from "@/lib/i18n";
import { usePreviewState, getContentPath } from "@/hooks/use-preview-state";
import { useAppStore } from "@/stores/useAppStore";
import HomeContent from "@/components/HomeContent";
import AccountAccessFlow from "@/components/AccountAccessFlow";

import NotificationsOverlay from "@/components/NotificationsOverlay";
import PointsRewardOverlay from "@/components/PointsRewardOverlay";
import { type HomeModule, type HomeModuleId } from "@/components/HomeModules";



import { INITIAL_MODULES, type HomeModuleSeed } from "@/data/homeModules";

import { useFeaturedPromos } from "@/hooks/useFeaturedPromos";
import { usePublicRewards } from "@/hooks/usePublicRewards";


import { useInviteSummary } from "@/hooks/use-invite-summary";
import { useSetHomeTown, useTerritory } from "@/hooks/use-territory";
import { useScopeNews } from "@/hooks/use-scope-news";
import TownPickerSheet from "@/components/TownPickerSheet";
import DemoEndSheet from "@/components/DemoEndSheet";
import DemoExploreGrid from "@/components/DemoExploreGrid";
import DemoRouteCard from "@/components/DemoRouteCard";
import { Button } from "@/components/ui/button";
import { useShareLink } from "@/hooks/useShareLink";
import DemoVideoSheet from "@/components/DemoVideoSheet";
import { useDemoVideo } from "@/hooks/use-demo-qr";
import { useChallenge, useChallengeLinks } from "@/hooks/use-challenge";
import type { HomeScopeProps } from "@/components/HomeContent";

type HomeProps = {
  /** Forzar estado para previews (`/home-registered`, `/home-no-registrado`). */
  forceAuthState?: "authed" | "guest";
};

const Home = ({ forceAuthState }: HomeProps = {}) => {
  const pointsConfig = usePointsConfig();
  const { items: notifications, hasUnread, loading: notifLoading, error: notifError, reload: reloadNotifs, markAllSeen } = useNotifications();
  const { user, loading: authLoading } = useAuth();
  const { profile } = useProfile();
  const account = useAccount();
  const { summary: invitationSummary } = useInviteSummary();
  const { town: cityName } = useLocationContext();
  const { lang } = useLang();
  const isShowcase = useAppStore(s => s.isShowcase);
  const pointsAwarded = useAppStore(s => s.session?.pointsAwarded);
  const navigate = useNavigate();
  // The intro video never opens by itself: only from the route block.
  const demoVideo = useDemoVideo(false);
  const preview = usePreviewState(false, false, false);
  const contentPath = (path: string) => getContentPath(path, preview.isSample ? "sample" : "live");

  // Estado real según sesión: sin user → mostrar CTA de login y ocultar
  // puntos / acceso a perfil. Con user → al revés.
  // Las rutas de preview pueden forzar el estado con `forceAuthState`.
  const isAuthed = forceAuthState ? forceAuthState === "authed" : !!user;
  const challenge = useChallenge(isAuthed);
  const links = useChallengeLinks();
  const friendShare = useShareLink({ link: links.friendLink ?? "", text: tf("invite.share.person_text", lang, { link: links.friendLink ?? "" }), title: t("share.title", lang) });
  const businessShare = useShareLink({ link: links.businessLink ?? "", text: tf("challenge.business_share_text", lang, { link: links.businessLink ?? "" }), title: t("share.title", lang) });
  // Each completed step refetches the route; keep the last one on screen meanwhile.
  const lastRoute = useRef(challenge.data);
  if (challenge.data) lastRoute.current = challenge.data;
  const routeData = challenge.data ?? lastRoute.current;
  const routeDone = isShowcase && !!challenge.data && challenge.data.total > 0 && challenge.data.doneCount === challenge.data.total;
  const [endOpen, setEndOpen] = useState(false);
  const wasRouteDone = useRef<boolean | null>(null);
  // Finishing the last step from Home opens the end of the demo once; afterwards the block reopens it.
  useEffect(() => {
    if (!challenge.data) return;
    if (wasRouteDone.current === false && routeDone) setEndOpen(true);
    wasRouteDone.current = routeDone;
  }, [routeDone, challenge.data]);
  const showLogin = !isAuthed;
  const showProfile = isAuthed;
  const showPoints = isAuthed;

  // Bandera de preview: permite que las rutas protegidas (historial, premis
  // canjats, perfil) sean navegables desde `/home-registered` sin sesión real.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (forceAuthState === "authed") {
      sessionStorage.setItem("km0_preview_authed", "1");
    } else if (forceAuthState === "guest") {
      sessionStorage.removeItem("km0_preview_authed");
    }
  }, [forceAuthState]);

  const [searchParams, setSearchParams] = useSearchParams();
  const [notifOpen, setNotifOpen] = useState(searchParams.get("notifs") === "open");
  const [rewardOpen, setRewardOpen] = useState(searchParams.get("welcome") === "1");
  const [moduleSeeds, setModuleSeeds] = useState<HomeModuleSeed[]>(INITIAL_MODULES);
  const [sheetContainer, setSheetContainer] = useState<HTMLDivElement | null>(null);

  const { promos, loading: eventsLoading, error: eventsError, reload: reloadEvents } = useFeaturedPromos(4);

  const territory = useTerritory();
  const scopeNews = useScopeNews();
  const setHomeTown = useSetHomeTown();
  const [townPickerOpen, setTownPickerOpen] = useState(false);
  const scope: HomeScopeProps | undefined = territory.isGrouped && territory.homeTown ? {
    homeTownName: territory.homeTown.name,
    nearbyTownNames: territory.nearbyTowns.map(town => town.name),
    onChangeTown: () => setTownPickerOpen(true),
    homeNews: scopeNews.home,
    nearbyNews: scopeNews.nearby,
    failedTownNames: {
      home: scopeNews.failedTownIds.includes(territory.homeTown.id),
      nearby: territory.nearbyTowns.filter(town => scopeNews.failedTownIds.includes(town.id)).map(town => town.name),
    },
    newsLoading: scopeNews.loading,
    newsError: scopeNews.error,
    reloadNews: scopeNews.reload,
    onSeeAllNews: () => navigate(contentPath("/news")),
    onOpenNews: (id: string) => navigate(contentPath(`/news?id=${encodeURIComponent(id)}`)),
  } : undefined;

  const { rewards, loading: rewardsLoading, error: rewardsError, reload: reloadRewards } = usePublicRewards();

  const toggleModule = (id: HomeModuleId) => {
    setModuleSeeds((prev) => prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m)));
  };

  const modulesWithHandlers: HomeModule[] = useMemo(
    () =>
      moduleSeeds.map((m) => {
        // Premis es acceso rápido público (catálogo /rewards); no se gatea
        // por sesión — el locked de HomeContent cubre conversión a registro.
        const active = m.active;
        return {
          id: m.id,
          active,
          label: t(m.labelKey, lang),
          onClick: () => {
            if (!active) return;
            if (m.id === "agenda") {
              navigate(contentPath("/events"));
              return;
            }
            if (m.id === "noticias") {
              navigate(contentPath("/news"));
              return;
            }
            if (m.id === "comerc") {
              navigate(contentPath("/merchants"));
              return;
            }
            if (m.id === "premis") {
              navigate("/rewards");
              return;
            }
            toggleModule(m.id);
          },
        };
      }),
    [moduleSeeds, lang, navigate, preview.isSample],
  );


  const openNotifications = () => {
    setNotifOpen(true);
    markAllSeen();
  };

  const goToProfile = () => navigate("/profile");
  const goToLogin = () => navigate("/login");
  const goToPoints = () => navigate("/points-history");
  const goToRewards = () => navigate("/redeemed-rewards");



  // Nombre: solo si el usuario está registrado Y ha guardado un first_name.
  const firstName = showProfile ? profile?.first_name?.trim() || null : null;

  // Saludo + subtítulo localizados según estado.
  const greeting = showLogin
    ? t("home.greeting.guest", lang)
    : t("home.greeting.registered", lang).replace("{name}", firstName ?? "");
  const subtitle = showLogin
    ? t("home.subtitle.guest", lang)
    : t("home.subtitle.registered", lang);

  const points = isAuthed ? account.balance : 0;
  const level = Math.floor(points / 1000) + 1;
  const nextLevel = level * 1000;
  const nextReward = rewards.find(reward => reward.costPoints > points)?.title;

  const reloadContent = () => preview.retry(() => { reloadEvents(); scopeNews.reload(); reloadRewards(); });
  const buildDemoRoute = (onStart: () => void) => !isShowcase ? undefined
    : challenge.loading && !routeData ? <div aria-busy data-testid="demo-route-loading" className="h-72 animate-pulse rounded-3xl bg-muted" />
    : challenge.error ? <div role="alert" className="rounded-3xl bg-card p-4 shadow-[var(--shadow-bubble)]"><p className="font-body text-sm text-destructive">{t("challenge.error", lang)}</p><Button variant="bubbleLink" onClick={challenge.reload}>{t("merchants.error.retry", lang)}</Button></div>
    : routeData && routeData.total > 0 ? <DemoRouteCard challenge={routeData} isAuthed={challenge.isAuthed} lang={lang}
        onVideo={demoVideo.replay} onStart={onStart} onLogin={goToLogin} onScan={() => navigate("/demo-qr")}
        onInviteFriend={() => { void friendShare.share().then(challenge.markFriendInvited); }}
        onInviteBusiness={() => { void businessShare.share().then(challenge.markBusinessInvited); }}
        onFinish={() => setEndOpen(true)} />
    : <p role="status" className="rounded-3xl bg-card p-4 font-ui text-sm text-km0-blue-900">{t("challenge.shops.upcoming", lang)}</p>;

  const sharedProps = {
    contentState: preview.state,
    isSample: preview.isSample,
    onRetryContent: reloadContent,
    cityName,
    townArtSrc: territory.loading ? null : territory.homeTown?.artUrl,
    showcaseBadge: isShowcase,
    // Demo only (town chosen after typing 00000): a real town never shows the poster, the route or the QR card.
    demoExplore: isShowcase ? <DemoExploreGrid townName={cityName} lang={lang} onOpen={id => modulesWithHandlers.find(module => module.id === id)?.onClick?.()} /> : undefined,
    hasAlerts: hasUnread,
    onToggleAlerts: openNotifications,
    greeting,
    subtitle,
    points,
    accountLoading: account.loading,
    nextLevel,
    nextReward,
    level,
    modules: modulesWithHandlers,
    promos,
    eventsLoading,
    eventsError: !!eventsError,
    rewards,
    rewardsLoading,
    rewardsError,
    reloadRewards,
    activeTab: "home" as const,
    isAuthed,
    onLogin: goToLogin,
    onHowItWorks: () => navigate("/how-it-works"),
    onHome: () => {},
    onProfile: goToProfile,
    onPoints: goToPoints,
    onRewards: goToRewards,
    onActions: () => navigate("/points-actions"),
    onInvite: () => navigate("/invite"),
    onViewInvitations: () =>
      navigate("/my-invitations?from=home", { state: { invitationOrigin: "home" } }),
    invitationSummary: isAuthed ? invitationSummary : null,
    showLogin,
    showPoints,
    onSeeAllEvents: () => navigate(contentPath("/events")),
    onSeeAllRewards: () => navigate("/rewards"),
    onSeeAllPromos: () => navigate("/rewards?tab=promos"),
    onOpenEvent: (id: string) => navigate(`/event?id=${id}`),
    onOpenPointsHistory: () => navigate("/points-history"),
    scope,

  };




  return (
    <AccountAccessFlow isAuthed={isAuthed} container={sheetContainer}>{access => (
    <>
      <div className="w-full h-full bg-km0-beige-50 overflow-hidden flex justify-center">
        <div ref={setSheetContainer} className="relative w-full max-w-[430px] h-full flex flex-col overflow-hidden bg-km0-beige-50">
          <HomeContent {...sharedProps} demoRoute={buildDemoRoute(() => access.open("puntos"))} onTabAccess={access.open} />
          {territory.territory && territory.isGrouped && (
            <TownPickerSheet
              open={townPickerOpen}
              onClose={() => setTownPickerOpen(false)}
              towns={territory.territory.towns}
              homeTownId={territory.territory.homeTownId}
              onSave={setHomeTown}
              lang={lang}
              container={sheetContainer}
            />
          )}
          <DemoVideoSheet open={isShowcase && demoVideo.open} lang={lang} container={sheetContainer} challenge={routeData} isAuthed={challenge.isAuthed} onStart={() => { demoVideo.close(); access.open("puntos"); }} onClose={demoVideo.close} />
          <DemoEndSheet open={isShowcase && endOpen} onClose={() => setEndOpen(false)} onAction={() => setEndOpen(false)} lang={lang} container={sheetContainer} />
          <NotificationsOverlay
            open={notifOpen}
            items={notifications}
            loading={notifLoading}
            error={notifError}
            lang={lang}
            onClose={() => setNotifOpen(false)}
            onReload={reloadNotifs}
            container={sheetContainer}
          />
          {rewardOpen && isAuthed && (
            <PointsRewardOverlay
              points={pointsAwarded ?? pointsConfig.signup}
              message={t("home.welcome.reason", lang)}
              contained
              onClose={() => {
                setRewardOpen(false);
                if (searchParams.get("welcome")) {
                  const next = new URLSearchParams(searchParams);
                  next.delete("welcome");
                  setSearchParams(next, { replace: true });
                }
              }}
            />
          )}
        </div>
      </div>
    </>
    )}</AccountAccessFlow>
  );
};

export default Home;
