import { tf, type Lang } from "@/lib/i18n";

interface DemoQrProgressProps { scanned: number; total: number; lang: Lang; /** Hide the text when the host already prints it. */ showLabel?: boolean; }

const DemoQrProgress = ({ scanned, total, lang, showLabel = true }: DemoQrProgressProps) => {
  const label = tf("demo.qr.progress", lang, { count: scanned, total });
  return <span className="block space-y-1.5">
    {showLabel && <span className="block font-ui text-sm font-extrabold text-km0-blue-800">{label}</span>}
    <span role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={scanned} aria-label={label} className="block h-2.5 overflow-hidden rounded-full bg-km0-beige-100">
      <span className="block h-full rounded-full bg-km0-yellow-500 transition-[width]" style={{ width: `${total ? (scanned / total) * 100 : 0}%` }} />
    </span>
  </span>;
};

export default DemoQrProgress;
