import type { PublicPromotion, PublicShop, PublicShopCategory } from "@/services/shopsApi";

/** Shapes of the public API answers, for tests only. */
export const apiShop = (id: string, name: string, category: string, extra: Partial<PublicShop> = {}): PublicShop => ({
  id, name, town_id: "town", town_name: "Demo KM0", emoji: "🏪", logo_url: `/api/v1/shops/${id}/media/logo`, has_logo: true, hero_url: null,
  categories: [category], visit_points: 100, address: "Carrer Major, 1", postal_code: "00000", phone: "937 000 001",
  website: null, description: `${name} ca`, description_i18n: { ca: `${name} ca`, es: `${name} es` }, opening_hours: null, ...extra,
});

export const apiPromotion = (id: string, shopId: string, type: PublicPromotion["type"], extra: Partial<PublicPromotion> = {}): PublicPromotion => ({
  id, shop_id: shopId, type, label: `label ${id}`, title: `title ${id}`, detail: `detail ${id}`, conditions: null,
  title_i18n: { ca: `title ${id}`, es: `título ${id}` }, detail_i18n: null, label_i18n: null, conditions_i18n: null,
  has_image: false, image_url: null, ...extra,
});

export const API_CATEGORIES: PublicShopCategory[] = [
  { slug: "bakery", emoji: "🥖", label: "Fleca", label_i18n: { ca: "Fleca", es: "Panadería", en: "Bakery" } },
  { slug: "cafe", emoji: "☕", label: "Cafeteria", label_i18n: { ca: "Cafeteria", es: "Cafetería", en: "Café" } },
];
