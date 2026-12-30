import { Button } from "@/components/ui/button";
import { t, tf, type Lang, type TKey } from "@/lib/i18n";
import agenda from "@/assets/burbuja/module-agenda.webp.asset.json";
import shops from "@/assets/burbuja/module-comercios.webp.asset.json";
import news from "@/assets/burbuja/module-noticias.webp.asset.json";
import rewards from "@/assets/burbuja/module-premios.webp.asset.json";

export type DemoExploreId = "agenda" | "noticias" | "comerc" | "premis";

const ITEMS: { id: DemoExploreId; image: string; title: TKey; text: TKey }[] = [
  { id: "agenda", image: agenda.url, title: "demo.home.explore.agenda", text: "demo.home.explore.agenda_text" },
  { id: "noticias", image: news.url, title: "demo.home.explore.news", text: "demo.home.explore.news_text" },
  { id: "comerc", image: shops.url, title: "demo.home.explore.shops", text: "demo.home.explore.shops_text" },
  { id: "premis", image: rewards.url, title: "demo.home.explore.rewards", text: "demo.home.explore.rewards_text" },
];

interface DemoExploreGridProps { townName: string; lang: Lang; onOpen: (id: DemoExploreId) => void; }

/** Demo-only Home section: the four town areas anyone can open without an account. */
const DemoExploreGrid = ({ townName, lang, onOpen }: DemoExploreGridProps) => (
  <section data-testid="demo-explore" className="space-y-3">
    <div className="flex items-start justify-between gap-2">
      <h2 className="min-w-0 break-words leading-tight font-brand text-lg font-black text-km0-blue-800">{tf("demo.home.explore.title", lang, { poble: townName })}</h2>
      <span className="shrink-0 rounded-full bg-km0-teal-100 px-2.5 py-0.5 font-ui text-xs font-bold text-km0-teal-700">{t("demo.home.explore.badge", lang)}</span>
    </div>
    <div className="grid grid-cols-2 gap-3">
      {ITEMS.map(item => (
        <Button key={item.id} type="button" variant="bubbleSurface" data-testid={`demo-explore-${item.id}`} onClick={() => onOpen(item.id)}
          className="h-auto min-w-0 flex-col gap-1 whitespace-normal rounded-3xl bg-card px-2 py-3 text-center shadow-[var(--shadow-bubble)]">
          <img src={item.image} alt="" className="h-16 w-16 object-contain" />
          <span className="font-ui text-sm font-extrabold text-km0-blue-800">{t(item.title, lang)}</span>
          <span className="font-body text-xs font-normal leading-snug text-muted-foreground">{t(item.text, lang)}</span>
        </Button>
      ))}
    </div>
  </section>
);

export default DemoExploreGrid;
