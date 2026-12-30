# Architecture rules

- Interior screens place the prop-driven ScreenHeader first in their portrait column; screens supply localized subtitles, back callbacks and NotificationBell actions, while HomeHero remains Home-only to prevent header variants drifting.

- Keep language-option sizing and interaction states inside `LanguageCard`, composed with the shared `Button`; the language page owns only the surrounding layout so presentation does not depend on descendant overrides.
- Extend shared Button variants for the Bubble finish without changing existing variants, so the language screen and unmigrated flows remain compatible.
- Keep points badges in PointsCoin; enrich territories with Town.artUrl from townsApi via the read-only rewards proxy and concurrent settled requests; townsApi owns per-postal-code localStorage artwork URLs and resolveTerritory exposes them immediately while hooks revalidate on mount. TownArt retains displayed artwork while loading replacements and reports load/error; PostalCode keeps the map until successful loading, so sample never invents artwork.
- Use useDragScroll for mouse dragging on nested scroll regions; each region owns one axis and suppresses drag-generated clicks while preserving native touch, wheel and keyboard scrolling.
- Use additive Bubble Button variants for consistent hover/press feedback without replacing foreground colors, so navigation remains visible on pointer entry and exit.
- Compose overlays with BubbleSheet inside their portrait frame; AccountBottomTabs and AccountAccessFlow own the shared locked-tab mock OTP flow, with AccountAccessTarget in types, so Home and interiors preserve destinations without data hooks importing presentation.

- Keep reward artwork and card framing in RewardArtwork/RewardCardFrame, and common filtering in FilterChip, so catalogue, redemptions and confirmation cannot drift visually.
- Keep the simulated ledger and redemptions per user in useMockAccountStore behind services/mock/account; every local redemption must atomically add its matching signed transaction.
- Use useLocationContext for municipality-aware views and municipalListings for complete, validated pagination; never modify the verified API contracts to fix callers.
- Compose Lovable-only DeviceShell in App, never product pages; product pages own a height-constrained portrait column supplied by the host.
- Keep route-based showcase badge visibility in lib/showcaseVisibility, separate from persisted selection, so entry screens can hide the mark without clearing the territory.
- Keep pilot point examples in mockPointsConfig; production reward amounts and expiry decisions remain backend-owned.

- Preserve API-provided reward translations in local redemption snapshots, so changing language never rewrites the redeemed item or its cost.

- Use useProfile for reactive profile reads and services/profile for local profile updates; presentation never imports the mock implementation.

- Use useAccount for localized account reads and redeemReward for redemption writes in product presentation; only the service assigns nullable collection codes so swapping production implementations does not require screen edits.
- Physical redemptions choose through usePickupShops/listPickupShops and ShopPickupList; redeemReward receives PickupShop, and the service snapshots pickupShop/pickupStatus so cards use redemption helpers for badges and code visibility.

- Product pages and components must consume stable, neutrally named data hooks/services, never mock stores/services or domain fixtures; data layers must not import presentation or contexts, data hooks expose loading/error/reload, and business rules stay outside presentation so production can replace implementations without editing screens (docs/KNOWLEDGE.md §5.1; migration reference: docs/ENCARGOS-LOVABLE.md).

- Use usePointsActions/useHomeActions, useInviteSummary/useInvitations, useInviteRewards and usePointsConfig for product reads; keep invitation aggregation and preview data variants inside the data hooks so production implementations can replace examples without editing presentation. Rewarded-friend "X of N" comes only from lib/inviteProgress over API-owned friendLimit, so every surface agrees.

- Only lib/shareUrl may read window.location.origin; use getShareLink/getCanonicalWebLink, openShareChannel and useInviteLink as stable sharing boundaries so installed-app implementations can replace browser behavior without editing presentation.

- Use useShops/useShop/useShopPromotions for merchant data and scannerService with types/scan for scanning; keep fixtures behind services and hide nullable distances so production can replace data without changing screens.

- Use getTerritory/useTerritory for scope and town ordering, and listScopeNews/listScopeEvents (one request per town, allSettled, home-town dedupe) via useScopeNews/useScopeEvents; town names live only in data, so 1-to-N town scopes need no screen edits.
- Keep the home-town distinction inside CategoryFilterMenu's isHome option flag so every town selector marks the user's own town without per-screen styling or new components.
- Reuse NoticiaCard variants for Home/list news and scope category reads through useScopeCategories; keep town filtering, initial news limits and category counting in lib/scopeListings so grouped screens share tested behavior without changing API contracts.

- Keep explicit preview content in data/sampleScope behind services/scopeContent; source-specific query keys prevent sample/live cache contamination, and sample remains a data source alongside the four screen states.
- Scope listShops through an optional Territory and share filterShops for search/category/town filtering; omit grouped presentation for single-town scopes to preserve the existing view.
- The rewards preview proxy maps only the public GET catalogue's explicit unknown-postal-code 404 to an empty list; preserve other errors and never substitute rewards from another municipality.
- Fold the towns list into TownChoice inside townsApi, which also remembers the last valid list (validated on read) for synchronous first paint; keep TownChoiceList prop-driven; the territory service owns the remembered choice used only for codes absent from example data, and useAppStore.isShowcase drives the frame mark, so production can integrate the list without the screen.

- Access doors: AccessConsent/useAccessConsent and AccessProviderDoors share the guard and presentation between Login and AccountAccessSheet; useAccessDoors owns ordering, services/access is the neutral local-auth boundary (including global sign-out), and preview parameters stay in services/hooks. EmailRequestStep is prop-driven and shared by both hosts; their previously accepted consent, invitation and destination persist through the email/OTP continuation, so missing email never becomes a social-error notice. Brand colours/fonts live in index.css tokens; legal/support destinations live in data. Profile contact consent is defaulted on hydration and stored with profile updates so legacy profiles remain opt-out. SocialSignInButton iconOnly renders the brand mark alone in a 40px square with the label kept as the accessible name, so the sheet and the initial access screen share one compact network row without losing the name read aloud.

- Serve approved legal copy from typed data through useLegalDocument; LegalLink opens a background-location overlay so entry, sheet, profile and business forms remain mounted, while direct legal URLs stay public and standalone.

- Keep town-choice account gating and local sign-out behind useTownChoiceAccess/services/townChoiceAccess; hydrate preview access synchronously so the sheet never flashes enabled, and disable the protected town list from its host fieldset.

- Keep HomeHero compact: TownArt sits in an absolute box below the bell beside the identity, so artwork ratios never change header height.
- Demo QR: useDemoQrShops/useDemoVideo over services/demoQr; `?demo=` forces states; scans write the ledger.
- Four-step route: useChallenge over services/challenge; reuses demo card, progress, ListStateGate.
- Demo mode: only `?demo=1` sets the flag (useDemoMode); DemoEndSheet ends the route and showcase redemptions.
