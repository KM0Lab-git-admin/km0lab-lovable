import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getGiftStatus, parseGiftState, submitGiftRequest } from "@/services/gift";
import { useAppStore } from "@/stores/useAppStore";
import { useGiftStore } from "@/stores/useGiftStore";
import type { Challenge } from "@/types/challenge";
import type { GiftContext, GiftRequest } from "@/types/gift";
export function useGift(challenge: Challenge | null) {
  const [params, setParams] = useSearchParams();
  const state = parseGiftState(params.get("state"));
  const userId = useAppStore(store => store.session?.user.id ?? null);
  const request = useGiftStore(store => userId ? store.requests[userId] : undefined);
  const [previewOpen, setPreviewOpen] = useState(state !== "default");
  useEffect(() => { if (state !== "default") setPreviewOpen(true); }, [state]);
  const context: GiftContext = { previewState: state, completed: !!challenge && challenge.total === 5 && challenge.doneCount === 5, shirtsLeft: challenge?.shirtsLeft ?? 25 };
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["gift", userId, state, context.completed, context.shirtsLeft, request], queryFn: () => getGiftStatus(context), retry: false });
  const mutation = useMutation({ mutationFn: (input: GiftRequest) => submitGiftRequest(input, context), onSuccess: () => client.invalidateQueries({ queryKey: ["gift"] }) });
  return { data: query.data ?? null, loading: query.isLoading, error: query.error?.message ?? mutation.error?.message ?? null, submitting: mutation.isPending, submit: mutation.mutateAsync,
    previewOpen: !!userId && previewOpen, dismissPreview: () => setPreviewOpen(false), reload: () => {
      mutation.reset();
      if (state === "gift-error") setParams(previous => { const next = new URLSearchParams(previous); next.set("state", "gift-form"); return next; }, { replace: true });
      else void query.refetch();
    } };
}
