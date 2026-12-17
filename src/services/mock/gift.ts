import { z } from "zod";
import { useAppStore } from "@/stores/useAppStore";
import { useGiftStore } from "@/stores/useGiftStore";
import type { GiftContext, GiftPreviewState, GiftRequest, GiftStatus } from "@/types/gift";
const delay = () => new Promise(resolve => setTimeout(resolve, 350));
const schema = z.object({ name: z.string().trim().min(1), address: z.string().trim().min(1), size: z.enum(["S", "M", "L", "XL"]), phone: z.string().trim() });
export const validGiftRequest = (request: GiftRequest): boolean => schema.safeParse(request).success;
export const parseGiftState = (value: string | null): GiftPreviewState => value === "gift-form" || value === "gift-sent" || value === "gift-error" || value === "gift-soldout" ? value : "default";
export async function getGiftStatus(context: GiftContext): Promise<GiftStatus> {
  await delay();
  const userId = useAppStore.getState().session?.user.id;
  const shirtsLeft = context.previewState === "gift-soldout" ? 0 : context.shirtsLeft;
  const canClaim = !!userId && (context.completed || context.previewState !== "default");
  const status = context.previewState === "gift-soldout" ? "soldout" : context.previewState === "gift-error" ? "error" : context.previewState === "gift-sent" || (userId && !!useGiftStore.getState().requests[userId]) ? "sent" : shirtsLeft === 0 ? "soldout" : "form";
  return { status, canClaim, shirtsLeft };
}
/** Validates a local example request; no points deduction and no real shipment. */
export async function submitGiftRequest(request: GiftRequest, context: GiftContext): Promise<void> {
  const parsed = schema.parse(request);
  const userId = useAppStore.getState().session?.user.id;
  const status = await getGiftStatus(context);
  if (!userId || useAppStore.getState().session?.user.id !== userId || !status.canClaim || status.status === "soldout" || status.status === "error") throw new Error("gift_unavailable");
  useGiftStore.getState().save(userId, { ...request, ...parsed });
}
