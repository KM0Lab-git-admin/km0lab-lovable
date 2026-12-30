/**
 * shopsApi — public shops, offers and shop categories of the business API.
 * Read-only, through the `rewards-api` proxy, validated with zod.
 */
import { z } from "zod";
import { cataloguePath, getPublic, type PublicCatalogueParams } from "@/services/businessApiClient";

const i18nMapSchema = z.record(z.string(), z.string()).nullable().optional();

const dayHoursSchema = z.object({
  closed: z.boolean().optional(),
  opens: z.string().nullable().optional(),
  closes: z.string().nullable().optional(),
  opens_2: z.string().nullable().optional(),
  closes_2: z.string().nullable().optional(),
});
export type PublicDayHours = z.infer<typeof dayHoursSchema>;

const publicShopSchema = z.object({
  id: z.string(),
  name: z.string(),
  town_id: z.string().nullable().optional(),
  locality_id: z.string().nullable().optional(),
  town_name: z.string().nullable().optional(),
  emoji: z.string().nullable().optional(),
  logo_url: z.string().nullable().optional(),
  has_logo: z.boolean().optional(),
  hero_url: z.string().nullable().optional(),
  categories: z.array(z.string()),
  visit_points: z.number(),
  address: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  website: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  description_i18n: i18nMapSchema,
  opening_hours: z.record(z.string(), dayHoursSchema).nullable().optional(),
});
export const publicShopsResponseSchema = z.array(publicShopSchema);
export type PublicShop = z.infer<typeof publicShopSchema>;

const publicPromotionSchema = z.object({
  id: z.string(),
  shop_id: z.string(),
  type: z.enum(["discount", "two_for_one", "gift", "special_price"]),
  label: z.string(),
  title: z.string(),
  detail: z.string(),
  conditions: z.string().nullable().optional(),
  label_i18n: i18nMapSchema,
  title_i18n: i18nMapSchema,
  detail_i18n: i18nMapSchema,
  conditions_i18n: i18nMapSchema,
  has_image: z.boolean().optional(),
  image_url: z.string().nullable().optional(),
});
export const publicPromotionsResponseSchema = z.array(publicPromotionSchema);
export type PublicPromotion = z.infer<typeof publicPromotionSchema>;

const shopCategorySchema = z.object({
  slug: z.string(),
  emoji: z.string().nullable().optional(),
  label: z.string().nullable().optional(),
  label_i18n: i18nMapSchema,
});
export const shopCategoriesResponseSchema = z.array(shopCategorySchema);
export type PublicShopCategory = z.infer<typeof shopCategorySchema>;

export function listPublicShops(params: PublicCatalogueParams): Promise<PublicShop[]> {
  return getPublic(cataloguePath("/api/v1/shops/public", params), publicShopsResponseSchema);
}

export function listPublicPromotions(params: PublicCatalogueParams): Promise<PublicPromotion[]> {
  return getPublic(cataloguePath("/api/v1/promotions/public", params), publicPromotionsResponseSchema);
}

/** Category names and emoji, in the order the API sorts them. */
export function listShopCategories(): Promise<PublicShopCategory[]> {
  return getPublic("/api/v1/shop-categories", shopCategoriesResponseSchema);
}
