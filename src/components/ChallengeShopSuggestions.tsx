import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validChallengeShopNames } from "@/services/challenge";
import { t, tf, type Lang } from "@/lib/i18n";

interface ShopForm { first: string; second: string; third: string; }
interface ChallengeShopSuggestionsProps { lang: Lang; submitted: boolean; onSubmit: (names: string[]) => Promise<void>; }
const FIELDS = ["first", "second", "third"] as const;

const ChallengeShopSuggestions = ({ lang, submitted, onSubmit }: ChallengeShopSuggestionsProps) => {
  const { register, control, handleSubmit, formState: { isSubmitting } } = useForm<ShopForm>({ defaultValues: { first: "", second: "", third: "" } });
  const values = useWatch({ control });
  const names = FIELDS.map(field => values[field] ?? "");
  const valid = validChallengeShopNames(names);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);
  if (submitted || sent) return <p role="status" className="rounded-3xl bg-card p-4 font-ui text-base font-medium text-km0-blue-900">{t("challenge.shops.thanks", lang)}</p>;
  return <form className="space-y-4" onSubmit={handleSubmit(async data => {
    setError(false);
    try { await onSubmit(FIELDS.map(field => data[field])); setSent(true); } catch { setError(true); }
  })}>
    <p className="font-body text-sm text-km0-blue-900">{t("challenge.shops.help", lang)}</p>
    {FIELDS.map((field, index) => <label key={field} className="block space-y-2 font-ui text-sm font-medium text-km0-blue-900">
      <span>{tf("challenge.shops.field", lang, { n: index + 1 })}</span>
      <Input {...register(field, { required: true })} required autoComplete="off" className="h-12 rounded-2xl bg-card" />
    </label>)}
    {names.every(name => name.trim()) && !valid && <p role="status" className="font-ui text-sm text-destructive">{t("challenge.shops.distinct", lang)}</p>}
    {error && <p role="alert" className="font-ui text-sm text-destructive">{t("challenge.shops.submit_error", lang)}</p>}
    <Button type="submit" variant="bubblePrimary" disabled={!valid || isSubmitting} className="min-h-11 w-full">{t("challenge.shops.send", lang)}</Button>
  </form>;
};
export default ChallengeShopSuggestions;
