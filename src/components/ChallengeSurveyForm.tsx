import { Controller, useForm, useWatch } from "react-hook-form";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import SurveyChoiceGroup from "@/components/SurveyChoiceGroup";
import { t, tf, type Lang, type TKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { validSurveyAnswers } from "@/services/survey";
import type { SurveyAnswers } from "@/types/survey";

interface ChallengeSurveyFormProps { lang: Lang; submitting: boolean; onSubmit: (answers: SurveyAnswers) => Promise<unknown>; }
type ChoiceField = "use" | "frequency" | "reward" | "role";
const CHOICES: Record<ChoiceField, { value: string; key: TKey }[]> = {
  use: ["yes", "maybe", "no"].map(value => ({ value, key: `challenge.survey.use.${value}` as TKey })),
  frequency: ["daily", "weekly", "monthly", "rarely"].map(value => ({ value, key: `challenge.survey.frequency.${value}` as TKey })),
  reward: ["discounts", "products", "gift", "events", "none"].map(value => ({ value, key: `challenge.survey.reward.${value}` as TKey })),
  role: ["neighbour", "shop", "council", "association", "other"].map(value => ({ value, key: `challenge.survey.role.${value}` as TKey })),
};
const TITLES: Record<ChoiceField, TKey> = { use: "challenge.survey.q2", frequency: "challenge.survey.q3", reward: "challenge.survey.q4", role: "challenge.survey.q5" };
const ChallengeSurveyForm = ({ lang, submitting, onSubmit }: ChallengeSurveyFormProps) => {
  const { control, register, setValue, handleSubmit } = useForm<SurveyAnswers>({
    defaultValues: { rating: "", use: "", frequency: "", reward: "", role: "", comment: "", contactConsent: false, phone: "" },
    resolver: values => validSurveyAnswers(values) ? { values, errors: {} } : { values: {}, errors: { root: { type: "required" } } },
  });
  const values = useWatch({ control }) as SurveyAnswers;
  const showContact = !!values.role && values.role !== "neighbour";
  return <form id="challenge-survey-form" className="space-y-4" onSubmit={handleSubmit(async answers => { await onSubmit(answers).catch(() => undefined); })}>
    <p className="font-body text-sm leading-relaxed text-km0-blue-900">{t("challenge.survey.notice", lang)}</p>
    <fieldset className="space-y-3 rounded-3xl bg-card p-4">
      <legend className="sr-only">{t("challenge.survey.q1", lang)}</legend>
      <p id="survey-rating-title" className="font-ui text-base font-bold text-km0-blue-900">{t("challenge.survey.q1", lang)}</p>
      <Controller control={control} name="rating" render={({ field }) => <RadioGroup required disabled={submitting} aria-labelledby="survey-rating-title" value={field.value} onValueChange={field.onChange} className="flex justify-between gap-1">
        {[1, 2, 3, 4, 5].map(rating => <label key={rating} className="relative flex h-11 w-11 cursor-pointer items-center justify-center" htmlFor={`survey-rating-${rating}`}>
          <RadioGroupItem id={`survey-rating-${rating}`} value={String(rating)} aria-label={tf("challenge.survey.stars", lang, { n: rating })} className="absolute inset-0 h-full w-full rounded-xl opacity-0 focus:opacity-100" />
          <Star aria-hidden className={cn("pointer-events-none h-8 w-8 text-km0-blue-800", Number(field.value) >= rating && "fill-km0-yellow-500")} />
        </label>)}
      </RadioGroup>} />
    </fieldset>
    {(Object.keys(CHOICES) as ChoiceField[]).map(name => <Controller key={name} control={control} name={name} render={({ field }) => <SurveyChoiceGroup id={`survey-${name}`} title={t(TITLES[name], lang)} value={field.value} disabled={submitting} onChange={value => {
      field.onChange(value);
      if (name === "role") { setValue("contactConsent", false); setValue("phone", ""); }
    }} choices={CHOICES[name].map(choice => ({ value: choice.value, label: t(choice.key, lang) }))} />} />)}
    {showContact && <div className="space-y-3 rounded-3xl bg-card p-4">
      <Controller control={control} name="contactConsent" render={({ field }) => <label htmlFor="survey-contact" className="flex cursor-pointer items-start gap-3 font-body text-sm leading-relaxed text-km0-blue-900">
        <Checkbox id="survey-contact" checked={field.value} disabled={submitting} onCheckedChange={checked => { field.onChange(checked === true); if (checked !== true) setValue("phone", ""); }} className="mt-1 h-5 w-5" />
        <span>{t("challenge.survey.contact", lang)}</span>
      </label>} />
      {values.contactConsent && <label className="block space-y-2 font-ui text-sm font-medium text-km0-blue-900"><span>{t("challenge.survey.phone", lang)}</span><Input {...register("phone")} type="tel" autoComplete="tel" disabled={submitting} className="h-12 rounded-2xl" /></label>}
    </div>}
    <label className="block space-y-3 rounded-3xl bg-card p-4 font-ui text-base font-bold text-km0-blue-900"><span>{t("challenge.survey.q6", lang)}</span><Textarea {...register("comment")} disabled={submitting} className="min-h-28 rounded-2xl font-body font-normal" /></label>
    <Button type="submit" variant="bubblePrimary" disabled={!validSurveyAnswers(values) || submitting} className="min-h-12 w-full">{t("challenge.shops.send", lang)}</Button>
  </form>;
};
export default ChallengeSurveyForm;
