/**
 * rewardsApi — consumo de la API real de premios (producción; host en lib/businessApi).
 *
 * Solo LECTURA: GET /api/v1/rewards/public?postal_code=&lang=[&demo=true]. Las
 * pantallas consumen estas funciones vía React Query; nunca hacen fetch
 * directamente. Las llamadas se enrutan por la edge function
 * `rewards-api` (proxy CORS), igual que `event-query` para eventos; las
 * imágenes relativas se absolutizan al host de la API (los <img> no
 * necesitan proxy).
 *
 * NOTA: no usa `apiClient.ts` (contrato intocable de events-query);
 * replica su patrón de validación zod con base propia.
 */
import { t, type Lang } from "@/lib/i18n";
import { toBusinessApiUrl } from "@/lib/businessApi";
import { cataloguePath, getPublic, type PublicCatalogueParams } from "@/services/businessApiClient";
import type { RewardCategory, RewardStatus } from "@/types/reward";
import { z } from "zod";

export { RewardsApiError, RewardsApiContractError } from "@/services/businessApiClient";

const i18nMapSchema = z.record(z.string(), z.string()).nullable().optional();

const publicRewardSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  name_i18n: i18nMapSchema,
  description_i18n: i18nMapSchema,
  image_url: z.string().nullable().optional(),
  has_image: z.boolean().optional(),
  type: z.enum(["balance", "discount", "experience", "merchandise", "product", "service"]),
  points_required: z.number(),
  value: z.string().nullable().optional(),
  stock: z.number().nullable().optional(),
  status: z.string(),
});

export const publicRewardsResponseSchema = z.array(publicRewardSchema);
export type PublicReward = z.infer<typeof publicRewardSchema>;

/** Premio adaptado para la UI (Home preview, catálogo). */
export interface ApiReward {
  translations?: Partial<Record<Lang, { title: string; description: string }>>;
  category: RewardCategory;
  status: RewardStatus;
  scope: string;
  id: string;
  title: string;
  description: string;
  kind: "voucher" | "ticket" | "product" | "discount";
  costPoints: number;
  valueLabel: string;
  stock: number | null;
  /** URL absoluta de la imagen; null si el premio no tiene. */
  imageUrl: string | null;
}

const KIND_BY_TYPE: Record<PublicReward["type"], ApiReward["kind"]> = {
  balance: "voucher",
  experience: "ticket",
  merchandise: "product",
  product: "product",
  service: "ticket",
  discount: "discount",
};

function pickI18n(
  base: string,
  i18n: Record<string, string> | null | undefined,
  lang: string,
): string {
  return i18n?.[lang] ?? i18n?.ca ?? i18n?.es ?? i18n?.en ?? base;
}

function adaptReward(raw: PublicReward, lang: string): ApiReward {
  return {
    translations: Object.fromEntries((["ca", "es", "en"] as const).map(language => [language, {
      title: pickI18n(raw.name, raw.name_i18n, language),
      description: pickI18n(raw.description ?? "", raw.description_i18n, language),
    }])),
    category: raw.type === "balance" ? "balance" : raw.type === "experience" || raw.type === "service" ? "experience" : raw.type === "discount" ? "discount" : "merchandising",
    status: raw.status === "active" ? "active" : "inactive",
    scope: t("catalog.scope", lang === "es" || lang === "en" ? lang : "ca"),
    id: raw.id,
    title: pickI18n(raw.name, raw.name_i18n, lang),
    description: pickI18n(raw.description ?? "", raw.description_i18n, lang),
    kind: KIND_BY_TYPE[raw.type],
    costPoints: raw.points_required,
    valueLabel: raw.value ?? "",
    stock: raw.stock ?? null,
    imageUrl: toBusinessApiUrl(raw.image_url),
  };
}

/** Active public rewards of a municipality, exactly as the API returns them. */
export async function listPublicRewards(params: PublicCatalogueParams): Promise<ApiReward[]> {
  const rewards = await getPublic(cataloguePath("/api/v1/rewards/public", params), publicRewardsResponseSchema);
  const lang = params.lang ?? "ca";
  return rewards.filter((r) => r.status === "active").map((r) => adaptReward(r, lang));
}
