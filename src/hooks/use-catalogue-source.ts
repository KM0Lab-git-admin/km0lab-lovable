import { useLang } from "@/contexts/LangContext";
import { DEMO_POSTAL_CODE } from "@/data/demo";
import { useLocationContext } from "@/hooks/use-location-context";
import { useAppStore } from "@/stores/useAppStore";
import type { ApiLang } from "@/services/businessApiClient";

/** The demo reads the demonstration catalogue; a real town reads its own postal code. */
export function useCatalogueSource(): { postalCode: string; lang: ApiLang; demo: boolean } {
  const { postalCode } = useLocationContext();
  const { lang } = useLang();
  const demo = useAppStore(state => state.isShowcase);
  return { postalCode: demo ? DEMO_POSTAL_CODE : postalCode, lang, demo };
}
