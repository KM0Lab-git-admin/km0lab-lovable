import { useCallback, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getSurvey, parseSurveyState, submitSurvey } from "@/services/survey";
import { useAppStore } from "@/stores/useAppStore";
import { useSurveyStore } from "@/stores/useSurveyStore";
import type { SurveyAnswers } from "@/types/survey";

export function useSurvey() {
  const [params, setParams] = useSearchParams();
  const state = parseSurveyState(params.get("state"));
  const userId = useAppStore(store => store.session?.user.id ?? null);
  const record = useSurveyStore(store => userId ? store.records[userId] : undefined);
  const [previewOpen, setPreviewOpen] = useState(state !== "default");
  useEffect(() => { if (state !== "default") setPreviewOpen(true); }, [state]);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["survey", userId, state, record], queryFn: () => getSurvey(state, userId), retry: false, enabled: !!userId });
  const mutation = useMutation({ mutationFn: (answers: SurveyAnswers) => submitSurvey(answers), onSuccess: async () => {
    await Promise.all([client.invalidateQueries({ queryKey: ["survey"] }), client.invalidateQueries({ queryKey: ["challenge"] }), client.invalidateQueries({ queryKey: ["mock-account"] })]);
  } });
  const reload = useCallback(() => {
    mutation.reset();
    if (state !== "default") setParams(previous => { const next = new URLSearchParams(previous); next.delete("state"); return next; }, { replace: true });
    else void query.refetch();
  }, [mutation, query, state, setParams]);
  return { sent: query.data?.sent ?? false, loading: !!userId && query.isLoading, error: query.error?.message ?? mutation.error?.message ?? null, reload,
    submitting: mutation.isPending, submit: mutation.mutateAsync, previewOpen: !!userId && previewOpen, dismissPreview: () => setPreviewOpen(false) };
}
