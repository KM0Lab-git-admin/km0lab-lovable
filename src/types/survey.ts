export type SurveyUse = "yes" | "maybe" | "no";
export type SurveyFrequency = "daily" | "weekly" | "monthly" | "rarely";
export type SurveyReward = "discounts" | "products" | "gift" | "events" | "none";
export type SurveyRole = "neighbour" | "shop" | "council" | "association" | "other";
export interface SurveyAnswers {
  rating: string;
  use: SurveyUse | "";
  frequency: SurveyFrequency | "";
  reward: SurveyReward | "";
  role: SurveyRole | "";
  comment: string;
  contactConsent: boolean;
  phone: string;
}
export interface SurveyRecord { answers: SurveyAnswers; submittedAt: string; }
export interface SurveyStatus { sent: boolean; }
export type SurveyPreviewState = "default" | "survey-loading" | "survey-error" | "survey-sent";
