import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { validGiftRequest } from "@/services/gift";
import { t, type Lang } from "@/lib/i18n";
import type { GiftRequest } from "@/types/gift";
interface ChallengeGiftFormProps { lang: Lang; submitting: boolean; onSubmit: (input: GiftRequest) => Promise<unknown>; onRules: () => void; onPrivacy: () => void; }
const ChallengeGiftForm = ({ lang, submitting, onSubmit, onRules, onPrivacy }: ChallengeGiftFormProps) => {
  const { register, control, handleSubmit } = useForm<GiftRequest>({ defaultValues: { name: "", address: "", size: "", phone: "" }, resolver: input => validGiftRequest(input) ? { values: input, errors: {} } : { values: {}, errors: { root: { type: "required" } } } });
  const values = useWatch({ control }) as GiftRequest;
  return <form className="space-y-4" onSubmit={handleSubmit(async input => { await onSubmit(input).catch(() => undefined); })}>
    <p className="font-body text-base text-km0-blue-900">{t("challenge.gift.intro", lang)}</p>
    <label className="block space-y-2 font-ui text-sm font-medium text-km0-blue-900"><span>{t("challenge.gift.name", lang)}</span><Input {...register("name")} required autoComplete="name" disabled={submitting} className="h-12 rounded-2xl bg-card" /></label>
    <label className="block space-y-2 font-ui text-sm font-medium text-km0-blue-900"><span>{t("challenge.gift.address", lang)}</span><Textarea {...register("address")} required autoComplete="street-address" disabled={submitting} className="rounded-2xl bg-card" /></label>
    <Controller control={control} name="size" render={({ field }) => <RadioGroup required value={field.value} onValueChange={field.onChange} disabled={submitting} aria-label={t("challenge.gift.size", lang)} className="space-y-2">
      <p className="font-ui text-sm font-medium text-km0-blue-900">{t("challenge.gift.size", lang)}</p>
      <div className="grid grid-cols-4 gap-2">{(["S", "M", "L", "XL"] as const).map(size => <label key={size} htmlFor={`gift-size-${size}`} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-card px-2 font-ui text-sm font-bold text-km0-blue-900"><RadioGroupItem id={`gift-size-${size}`} value={size} /><span>{size}</span></label>)}</div>
    </RadioGroup>} />
    <label className="block space-y-2 font-ui text-sm font-medium text-km0-blue-900"><span>{t("challenge.gift.phone", lang)}</span><Input {...register("phone")} type="tel" autoComplete="tel" disabled={submitting} className="h-12 rounded-2xl bg-card" /><span className="block font-body text-xs font-normal">{t("challenge.gift.phone_help", lang)}</span></label>
    <div className="space-y-2 font-body text-sm leading-relaxed text-km0-blue-900">
      <p>{t("challenge.gift.data_notice", lang)}</p>
      <div className="flex flex-wrap items-center gap-1"><Button variant="bubbleLink" type="button" onClick={onRules} className="px-1 underline">{t("challenge.rules", lang)}</Button><span>{t("challenge.gift.separator", lang)}</span><Button variant="bubbleLink" type="button" onClick={onPrivacy} className="px-1 underline">{t("challenge.gift.privacy_link", lang)}</Button></div>
    </div>
    <Button type="submit" variant="bubblePrimary" disabled={!validGiftRequest(values) || submitting} className="min-h-12 w-full">{t("challenge.shops.send", lang)}</Button>
  </form>;
};
export default ChallengeGiftForm;
