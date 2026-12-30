import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterChipProps { active: boolean; onClick: () => void; label: string; className?: string; tone?: "yellow" | "teal"; }
const FilterChip = ({ active, onClick, label, className, tone = "yellow" }: FilterChipProps) => (
  <Button type="button" variant="bubbleSurface" aria-pressed={active} onClick={onClick}
    className={cn("h-auto min-h-10 whitespace-normal rounded-full px-3 py-2 font-ui text-xs font-bold text-km0-blue-800", active ? tone === "teal" ? "bg-km0-teal-700 text-primary-foreground" : "bg-km0-yellow-400" : "bg-card", className)}>
    {label}
  </Button>
);
export default FilterChip;