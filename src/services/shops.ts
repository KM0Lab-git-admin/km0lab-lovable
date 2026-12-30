import { toBusinessApiUrl } from "@/lib/businessApi";
import type { ApiLang, PublicCatalogueParams } from "@/services/businessApiClient";
import { listPublicPromotions, listPublicShops, listShopCategories, type PublicDayHours, type PublicPromotion, type PublicShop, type PublicShopCategory } from "@/services/shopsApi";
import type { Territory, Town } from "@/types/territory";
import type { CategoriaAdherit, ComercAdherit, ComercDetall, PromocioInfo, ShopPromotion } from "@/types/comercAdherit";

/** Which catalogue to read: the neighbour's municipality or the demonstration town. */
export interface ShopSource { postalCode: string; lang: ApiLang; demo: boolean }

export interface ShopDirectory { shops: ComercAdherit[]; categories: CategoriaAdherit[]; details: ComercDetall[] }

export interface ShopOffer extends PromocioInfo { shopId: string }

type Bilingual = { ca: string; es: string };
const FALLBACK_CATEGORY = "other";
const WEEK_DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

const bilingual = (base: string, i18n: Record<string, string> | null | undefined): Bilingual => ({ ca: i18n?.ca ?? base, es: i18n?.es ?? base });

/** One request per town of the scope; the demo reads its single demonstration town. */
function requests(territory: Territory | null | undefined, source: ShopSource): { params: PublicCatalogueParams; town: Town | null }[] {
  const home = territory?.towns.find(town => town.id === territory.homeTownId) ?? null;
  if (source.demo || !territory) return [{ params: { postalCode: source.postalCode, lang: source.lang, demo: source.demo }, town: home }];
  return territory.towns.filter(town => town.postalCodes.length > 0)
    .map(town => ({ params: { postalCode: town.postalCodes[0], lang: source.lang }, town }));
}

async function collect<T extends { id?: string }>(territory: Territory | null | undefined, source: ShopSource, read: (params: PublicCatalogueParams) => Promise<T[]>): Promise<{ item: T; town: Town | null }[]> {
  const groups = await Promise.all(requests(territory, source).map(async ({ params, town }) => (await read(params)).map(item => ({ item, town }))));
  const seen = new Set<string>();
  return groups.flat().filter(({ item }) => {
    const id = item.id ?? "";
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function todayHours(shop: PublicShop, now: Date): Pick<ComercDetall, "obertAra" | "horariAvui" | "tancaA"> {
  const day: PublicDayHours | undefined = shop.opening_hours?.[WEEK_DAYS[now.getDay()]];
  if (!shop.opening_hours || !day) return { obertAra: null, horariAvui: null };
  const ranges = day.closed ? [] : [[day.opens, day.closes], [day.opens_2, day.closes_2]]
    .filter((range): range is [string, string] => Boolean(range[0] && range[1]));
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const current = ranges.find(([opens, closes]) => opens <= time && time < closes);
  return {
    obertAra: Boolean(current),
    horariAvui: ranges.length > 0 ? ranges.map(([opens, closes]) => `${opens}–${closes}`).join(" · ") : null,
    tancaA: current?.[1],
  };
}

function adaptShop(shop: PublicShop, town: Town | null, grouped: boolean, categories: Map<string, PublicShopCategory>, now: Date): { summary: ComercAdherit; detail: ComercDetall } {
  const slug = shop.categories[0] ?? FALLBACK_CATEGORY;
  const categoryName = (key: string): Bilingual => bilingual(categories.get(key)?.label ?? key, categories.get(key)?.label_i18n);
  const emoji = shop.emoji ?? categories.get(slug)?.emoji ?? undefined;
  const logo = shop.has_logo === false ? undefined : toBusinessApiUrl(shop.logo_url) ?? undefined;
  const address = shop.address ?? "";
  return {
    summary: {
      id: shop.id, nom: shop.name, categoriaSlug: slug, categoriaNom: categoryName(slug), adreca: address,
      distanciaM: null, punts: shop.visit_points, teQR: shop.visit_points > 0, emoji, imatge: logo,
      ...(grouped && town ? { townId: town.id, townName: town.name } : {}),
    },
    detail: {
      id: shop.id, nom: shop.name, categoria: categoryName(slug),
      subcategoria: shop.categories[1] ? categoryName(shop.categories[1]) : undefined,
      imatge: toBusinessApiUrl(shop.hero_url) ?? logo, emoji, ...todayHours(shop, now),
      adreca: address, codiPostal: shop.postal_code ?? "", poblacio: shop.town_name ?? town?.name ?? "",
      distanciaM: null, telefon: shop.phone ?? undefined, web: shop.website?.replace(/^https?:\/\//, "") || undefined,
      descripcio: bilingual(shop.description ?? "", shop.description_i18n),
      punts: shop.visit_points, visitat: false, promocions: [],
    },
  };
}

/** Shops of the scope exactly as the API returns them; an empty answer stays empty. */
export async function listShops(territory: Territory | null | undefined, source: ShopSource): Promise<ShopDirectory> {
  const [rows, categoryList] = await Promise.all([
    collect(territory, source, listPublicShops),
    // Names are decoration: without them a category shows its API key.
    listShopCategories().catch((): PublicShopCategory[] => []),
  ]);
  const categoryBySlug = new Map(categoryList.map(category => [category.slug, category]));
  const grouped = (territory?.towns.length ?? 0) > 1;
  const now = new Date();
  const adapted = rows.map(({ item, town }) => adaptShop(item, town, grouped, categoryBySlug, now));
  const shops = adapted.map(shop => shop.summary);
  const used = [...new Set(shops.map(shop => shop.categoriaSlug))];
  const order = (slug: string) => { const index = categoryList.findIndex(category => category.slug === slug); return index < 0 ? categoryList.length : index; };
  const categories = used.sort((a, b) => order(a) - order(b)).map((slug): CategoriaAdherit => {
    const sample = shops.find(shop => shop.categoriaSlug === slug);
    return { slug, nom: sample?.categoriaNom ?? { ca: slug, es: slug }, count: shops.filter(shop => shop.categoriaSlug === slug).length, emoji: categoryBySlug.get(slug)?.emoji ?? sample?.emoji };
  });
  return { shops, categories, details: adapted.map(shop => shop.detail) };
}

function adaptOffer(offer: PublicPromotion): ShopOffer {
  return {
    id: offer.id, shopId: offer.shop_id, type: offer.type, etiqueta: offer.label,
    titol: bilingual(offer.title, offer.title_i18n), detall: bilingual(offer.detail, offer.detail_i18n),
    condicio: offer.conditions ? bilingual(offer.conditions, offer.conditions_i18n) : undefined,
    offerImage: offer.has_image ? toBusinessApiUrl(offer.image_url) ?? undefined : undefined,
  };
}

/** Offers of the scope's shops; the shop supplies its identity and fallback image. */
export async function listShopOffers(territory: Territory | null | undefined, source: ShopSource): Promise<ShopOffer[]> {
  return (await collect(territory, source, listPublicPromotions)).map(({ item }) => adaptOffer(item));
}

/** Crosses each offer's shop with the shop list; an offer without a listed shop is not shown. */
export function joinShopPromotions(offers: ShopOffer[], directory: ShopDirectory): ShopPromotion[] {
  const shops = new Map(directory.details.map(shop => [shop.id, shop]));
  return offers.flatMap(offer => {
    const shop = shops.get(offer.shopId);
    return shop ? [{ ...offer, shopName: shop.nom, shopEmoji: shop.emoji, shopImage: shop.imatge }] : [];
  });
}

export function findShop(id: string, directory: ShopDirectory, offers: ShopOffer[]): ComercDetall | null {
  const shop = directory.details.find(detail => detail.id === id);
  return shop ? { ...shop, promocions: offers.filter(offer => offer.shopId === id) } : null;
}
