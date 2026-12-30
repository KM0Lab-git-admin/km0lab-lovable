import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/useAppStore";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, MapPinOff, AlertTriangle, Loader2 } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import BrandedFrame from "@/components/BrandedFrame";
import postalCodeMapAsset from "@/assets/postal-code-map.png.asset.json";
import { lookupTown } from "@/lib/postalCodes";
import { useLang } from "@/contexts/LangContext";
import { t } from "@/lib/i18n";
import { useTerritoryFor } from "@/hooks/use-territory";
import { TownTag } from "@/components/TownTag";
import TownArt from "@/components/TownArt";
import BubbleSheet from "@/components/BubbleSheet";
import TownChoiceList from "@/components/TownChoiceList";
import { useTownChoices } from "@/hooks/use-town-choices";
import { useTownChoiceAccess } from "@/hooks/use-town-choice-access";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { forgetTownChoice, rememberTownChoice } from "@/services/territory";
import type { TownChoice } from "@/types/territory";

const CHOICE_CODE = "00000";

const PostalCode = () => {
  const navigate = useNavigate();
  const { lang } = useLang();
  const reduceMotion = useReducedMotion();

  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<"idle" | "found" | "not_found">("idle");
  const [resolvedTown, setResolvedTown] = useState<string | null>(null);
  const [loadedArtSrc, setLoadedArtSrc] = useState<string | null>(null);
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<TownChoice | null>(null);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const townChoices = useTownChoices();
  const choiceAccess = useTownChoiceAccess();
  const demoMode = useDemoMode();

  const isNumeric = /^\d*$/.test(value);
  const isChoiceCode = value === CHOICE_CODE;
  const isComplete = value.length === 5 && isNumeric && !isChoiceCode;
  const cityName = validationResult === "found" ? resolvedTown : null;
  const showError = touched && !isNumeric;
  const showNotFound = validationResult === "not_found";
  const { homeTown, nearbyTowns } = useTerritoryFor(cityName ? value : null);
  const townArtSrc = cityName ? homeTown?.artUrl : null;
  const isArtReady = !!townArtSrc && loadedArtSrc === townArtSrc;

  useEffect(() => {
    if (!isComplete) {
      setIsValidating(false);
      setValidationResult("idle");
      setResolvedTown(null);
      return;
    }
    let cancelled = false;
    setIsValidating(true);
    setValidationResult("idle");
    lookupTown(value).then((town) => {
      if (cancelled) return;
      setIsValidating(false);
      setResolvedTown(town);
      setValidationResult(town ? "found" : "not_found");
    });
    return () => {
      cancelled = true;
    };
  }, [value, isComplete]);

  const openChoices = () => {
    inputRef.current?.blur();
    setSelectedChoice(null);
    setChoiceOpen(true);
  };

  useEffect(() => {
    if (isChoiceCode) openChoices();
  }, [isChoiceCode]);

  const handleChoose = () => {
    if (choiceAccess.blocked) return;
    const home = selectedChoice?.towns.find(town => town.postalCodes.length > 0);
    const postalCode = home?.postalCodes[0];
    if (!selectedChoice || !home || !postalCode) return;
    rememberTownChoice(selectedChoice);
    const store = useAppStore.getState();
    store.setLocation(postalCode, home.name);
    store.setShowcase(true);
    try {
      localStorage.setItem("km0_postal_code", postalCode);
      localStorage.setItem("km0_town", home.name);
    } catch {/* localStorage puede fallar en modo privado */}
    setChoiceOpen(false);
    navigate("/home");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setValidationResult("idle");
    setResolvedTown(null);
    setLoadedArtSrc(null);
    if (!touched) setTouched(true);
  };

  const handleSubmit = () => {
    if (!isComplete || !cityName) return;
    forgetTownChoice();
    useAppStore.getState().setShowcase(false);
    useAppStore.getState().setLocation(value, cityName);
    // localStorage para que sobreviva recargas y se pueda leer desde Home/Login.
    try {
      localStorage.setItem("km0_postal_code", value);
      localStorage.setItem("km0_town", cityName);
    } catch {/* localStorage puede fallar en modo privado */}
    navigate("/home");
  };

  return (
    <BrandedFrame onBack={() => navigate(-1)} backAriaLabel={t("common.back", lang)} frameRef={setFrame}>
      {/* Maqueta ÚNICA portrait, centrada verticalmente en el marco. */}
      <div className="w-full max-w-[390px] mx-auto flex flex-col gap-6 vertical-mobile:gap-7 min-h-full justify-center py-4">
        <motion.div
          layout
          className={`relative w-full mx-auto shrink-0 rounded-3xl overflow-hidden shadow-lg transition-[max-width] duration-300 ${isArtReady ? "aspect-[4/3] max-w-[240px]" : demoMode ? "aspect-square max-w-[272px]" : "aspect-square max-w-[320px]"}`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.15 }}
        >
          <img
            src={postalCodeMapAsset.url}
            alt={t("postal.image_alt", lang)}
            aria-hidden={isArtReady}
            className="h-full w-full object-cover"
          />
          <AnimatePresence>
            {townArtSrc && (
              <motion.div
                key={townArtSrc}
                aria-hidden={!isArtReady}
                className="absolute inset-0 flex items-center justify-center bg-km0-yellow-500 p-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: isArtReady ? 1 : 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.18 }}
              >
                <TownArt src={townArtSrc} onLoad={() => setLoadedArtSrc(townArtSrc)} onError={() => setLoadedArtSrc(null)} className="pointer-events-none h-full w-full select-none object-contain object-center" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          className={`text-center px-2 min-h-[52px] flex items-center justify-center ${demoMode ? "shrink-0" : ""}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          {cityName ? (
            <motion.div key="city" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} className="w-full px-2">
              <h1 className="font-brand font-medium text-xl vertical-mobile:text-2xl text-km0-teal-600 leading-tight text-center break-words">
                <span className="mr-1">📍</span>{cityName}
              </h1>
              {nearbyTowns.length > 0 && (
                <div className="mt-2 flex flex-col items-center gap-1.5">
                  <p className="font-body text-xs text-muted-foreground">{t("territory.alsoSee", lang)}</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {nearbyTowns.map(town => <TownTag key={town.id} townName={town.name} lang={lang} />)}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              <h1 className="font-brand font-bold text-2xl text-primary leading-tight mb-2 vertical-mobile:mb-3">{t("postal.title", lang)}</h1>
              {demoMode
                ? <p role="note" data-testid="demo-postal-notice" className="font-ui text-sm font-bold leading-snug text-km0-blue-800 underline decoration-km0-yellow-500 decoration-2 underline-offset-4">{t("demo.postal_notice", lang)}</p>
                : <p className="font-body text-sm text-muted-foreground leading-relaxed">{t("postal.subtitle", lang)}</p>}
            </motion.div>
          )}
        </motion.div>

        <motion.div
          className="flex flex-col gap-2 px-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-sm transition-colors ${
            showNotFound || showError
              ? "bg-destructive/5 border-destructive/50 focus-within:border-destructive"
              : "bg-white border-km0-beige-200 focus-within:border-km0-teal-400"
          }`}>
            {showNotFound || showError
              ? <MapPinOff className="text-destructive shrink-0" size={22} />
              : <MapPin className="text-km0-teal-500 shrink-0" size={22} />}
            <input
              ref={inputRef} onClick={() => { if (isChoiceCode && !choiceOpen) openChoices(); }}
              type="text" inputMode="numeric" pattern="[0-9]*" maxLength={5}
              placeholder={t("postal.placeholder", lang)} value={value} onChange={handleChange}
              className="flex-1 bg-transparent font-ui text-lg text-foreground placeholder:text-muted-foreground/50 outline-none"
            />
          </div>
          {showError && (
            <div className="flex items-center gap-1.5 text-destructive font-ui text-sm px-1">
              <AlertTriangle size={14} /><span>{t("postal.error_numeric", lang)}</span>
            </div>
          )}
          <AnimatePresence>
            {showNotFound && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="flex items-center gap-1.5 text-destructive font-ui text-sm px-1">
                <AlertTriangle size={14} /><span>{t("postal.error_notfound", lang)}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div className="px-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }}>
          <Button variant="bubblePrimary"
            onClick={handleSubmit}
            disabled={!cityName || isValidating || choiceOpen}
            className="w-full bg-primary text-primary-foreground font-ui font-semibold text-sm px-5 py-2.5 rounded-2xl hover:bg-km0-blue-600 hover:scale-[1.03] transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2"
          >
            {isValidating ? <Loader2 size={18} className="animate-spin" /> : t("common.continue", lang)}
          </Button>
        </motion.div>
      </div>
      <BubbleSheet open={choiceOpen} onClose={() => setChoiceOpen(false)} title={t("demo.title", lang)} lang={lang} container={frame}
        footer={(
          <Button type="button" variant="bubblePrimary" disabled={choiceAccess.blocked || !selectedChoice} onClick={handleChoose} className="w-full">{t("demo.enter", lang)}</Button>
        )}>
        <p className="mb-4 font-body text-sm text-km0-blue-700">{t("demo.help", lang)}</p>
        {choiceAccess.blocked && (
          <div role="alert" className="mb-4 flex flex-col items-start gap-3 rounded-lg border border-km0-yellow-500 bg-km0-yellow-100 p-3 text-km0-blue-800">
            <p className="font-body text-sm leading-relaxed">{t("demo.account_warning", lang).replace("{poble}", choiceAccess.accountTown ?? "")}</p>
            {choiceAccess.error && <p className="font-body text-sm text-destructive">{t("profile.logout_all.error", lang)}</p>}
            <Button type="button" variant="bubbleSurface" disabled={choiceAccess.loading} onClick={() => { void choiceAccess.signOut(); }} className="max-w-full">
              {choiceAccess.loading && <Loader2 aria-hidden size={16} className="animate-spin" />}
              {t("profile.logout", lang)}
            </Button>
          </div>
        )}
        <fieldset disabled={choiceAccess.blocked} aria-disabled={choiceAccess.blocked} className={choiceAccess.blocked ? "min-w-0 pointer-events-none opacity-40" : "min-w-0"}>
          <TownChoiceList choices={townChoices.choices} loading={townChoices.loading} error={townChoices.error} selectedId={selectedChoice?.id ?? null}
            onSelect={setSelectedChoice} onRetry={townChoices.reload} onBack={() => setChoiceOpen(false)} lang={lang} />
        </fieldset>
      </BubbleSheet>
    </BrandedFrame>
  );
};

export default PostalCode;
