export interface GiftRequest { name: string; address: string; size: "" | "S" | "M" | "L" | "XL"; phone: string; }
export type GiftPreviewState = "default" | "gift-form" | "gift-sent" | "gift-error" | "gift-soldout";
export interface GiftContext { previewState: GiftPreviewState; completed: boolean; shirtsLeft: number; }
export interface GiftStatus { status: "form" | "sent" | "error" | "soldout"; canClaim: boolean; shirtsLeft: number; }
