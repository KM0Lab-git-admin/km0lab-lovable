import type { DemoQrShop } from "@/types/demoQr";

type DemoQrSeed = Omit<DemoQrShop, "scanned" | "qrPayload" | "categoryEmoji">;

/** Example businesses of the demo circuit: 7 shops and 3 services. */
export const DEMO_QR_SHOPS: DemoQrSeed[] = [
  { id: "demo-forn-can-riera", order: 1, name: "Forn Can Riera", kind: "shop", categorySlug: "alimentacio" },
  { id: "demo-fruiteria-sol", order: 2, name: "Fruiteria Sol", kind: "shop", categorySlug: "alimentacio" },
  { id: "demo-carnisseria-vidal", order: 3, name: "Carnisseria Vidal", kind: "shop", categorySlug: "alimentacio" },
  { id: "demo-peixateria-del-port", order: 4, name: "Peixateria del Port", kind: "shop", categorySlug: "alimentacio" },
  { id: "demo-llibreria-lletraferit", order: 5, name: "Llibreria Lletraferit", kind: "shop", categorySlug: "cultura" },
  { id: "demo-boutique-marina", order: 6, name: "Boutique Marina", kind: "shop", categorySlug: "moda" },
  { id: "demo-cafe-de-la-placa", order: 7, name: "Cafè de la Plaça", kind: "shop", categorySlug: "restauracio" },
  { id: "demo-perruqueria-estil", order: 8, name: "Perruqueria Estil", kind: "service", categorySlug: "salut" },
  { id: "demo-farmacia-centre", order: 9, name: "Farmàcia Centre", kind: "service", categorySlug: "salut" },
  { id: "demo-taller-bicis-la-roda", order: 10, name: "Taller de Bicis La Roda", kind: "service", categorySlug: "serveis" },
];

/** Default example progress: the first three are already scanned. */
export const DEMO_QR_INITIAL_SCANNED = DEMO_QR_SHOPS.slice(0, 3).map(shop => shop.id);
