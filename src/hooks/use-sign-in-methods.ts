import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getSignInMethods, linkProvider as linkProviderService } from "@/services/mock/auth";
import type { AccessProvider, AccessResult, SignInMethods } from "@/types/access";

export interface UseSignInMethods {
  methods: SignInMethods | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
  linkProvider: (provider: AccessProvider) => Promise<AccessResult>;
}

export const useSignInMethods = (): UseSignInMethods => {
  const { session } = useAuth();
  const client = useQueryClient();
  const user = session?.user ?? null;
  const createdAt = session?.createdAt ?? new Date(0).toISOString();
  const key = ["sign-in-methods", user?.id ?? null];
  const query = useQuery({
    queryKey: key,
    queryFn: () => getSignInMethods({ id: user!.id, email: user!.email }, createdAt),
    enabled: Boolean(user),
    retry: false,
  });
  const reload = useCallback(() => { void query.refetch(); }, [query]);
  const linkProvider = useCallback(async (provider: AccessProvider) => {
    if (!user) return { error: { message: "No session" } };
    const result = await linkProviderService(user.id, provider, createdAt);
    if (!result.error && !result.cancelled) await client.invalidateQueries({ queryKey: ["sign-in-methods", user.id] });
    return result;
  }, [user, createdAt, client]);
  return {
    methods: query.data ?? null,
    loading: Boolean(user) && query.isPending,
    error: query.error ? query.error.message : null,
    reload,
    linkProvider,
  };
};
