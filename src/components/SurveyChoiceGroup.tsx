import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
interface SurveyChoiceGroupProps {
  id: string; title: string; value: string; onChange: (value: string) => void;
  choices: { value: string; label: string }[]; disabled?: boolean;
}
const SurveyChoiceGroup = ({ id, title, value, onChange, choices, disabled }: SurveyChoiceGroupProps) => <fieldset className="space-y-3 rounded-3xl bg-card p-4">
  <legend className="sr-only">{title}</legend>
  <p id={`${id}-title`} className="font-ui text-base font-bold text-km0-blue-900">{title}</p>
  <RadioGroup required disabled={disabled} aria-labelledby={`${id}-title`} value={value} onValueChange={onChange}>
    {choices.map(choice => <label key={choice.value} htmlFor={`${id}-${choice.value}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-km0-blue-100 px-3 py-2 font-body text-sm text-km0-blue-900">
      <RadioGroupItem id={`${id}-${choice.value}`} value={choice.value} className="h-5 w-5 shrink-0" /><span>{choice.label}</span>
    </label>)}
  </RadioGroup>
</fieldset>;
export default SurveyChoiceGroup;
