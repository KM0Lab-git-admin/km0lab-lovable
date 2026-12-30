/**
 * Comerç adherit al programa de punts.
 * Dades de l'API pública de comerços, adaptades a `services/shops.ts`.
 */
export interface ComercAdherit {
  id: string;
  nom: string;
  categoriaSlug: string;
  categoriaNom: { ca: string; es: string };
  adreca: string;
  /** Distància en metres; l'API pública no la dóna. */
  distanciaM: number | null;
  /** Punts per visita (`visit_points`). */
  punts: number;
  /** Si dóna punts escanejant QR al comerç. */
  teQR: boolean;
  /** Emoji fallback quan no hi ha imatge. */
  emoji?: string;
  /** URL del logo/miniatura. Opcional. */
  imatge?: string;
  /** Classe Tailwind de fons de la miniatura (bg-km0-*). */
  bg?: string;
  /** Town the shop belongs to inside the scope. */
  townId?: string;
  townName?: string;
}

export interface CategoriaAdherit {
  slug: string;
  nom: { ca: string; es: string };
  count: number;
  emoji?: string;
}

export type PromotionType = "discount" | "two_for_one" | "gift" | "special_price";

/** Promoció informativa d'un comerç (sense canje ni codi). */
export interface PromocioInfo {
  id: string;
  etiqueta: string; // "-5%", "2×1", "Regal"
  type: PromotionType;
  titol: { ca: string; es: string };
  detall: { ca: string; es: string };
  condicio?: { ca: string; es: string };
  /** Imagen propia de la oferta; si falta, la tarjeta usa la imagen del comercio. */
  offerImage?: string;
}

export interface ShopPromotion extends PromocioInfo {
  shopId: string;
  shopName: string;
  shopEmoji?: string;
  shopImage?: string;
  shopBg?: string;
}

/** Detall complet d'un comerç adherit. */
export interface ComercDetall {
  id: string;
  nom: string;
  categoria: { ca: string; es: string };
  subcategoria?: { ca: string; es: string };
  imatge?: string;
  emoji?: string;
  bg?: string;
  /** null quan l'API no dóna horari. */
  obertAra: boolean | null;
  /** "07:00–20:00"; null si avui tanca o no hi ha horari. */
  horariAvui: string | null;
  tancaA?: string;    // "20:00"
  adreca: string;
  codiPostal: string;
  poblacio: string;
  distanciaM: number | null;
  telefon?: string;
  web?: string;
  coordenades?: { lat: number; lng: number };
  descripcio: { ca: string; es: string };
  punts: number;
  visitat: boolean;
  promocions: PromocioInfo[];
}
