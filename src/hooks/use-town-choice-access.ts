import { useState } from "react";
import { useLocation } from "react-router-dom";
import { getTownChoiceAccess, signOutTownChoiceAccount } from "@/services/townChoiceAccess";

export function useTownChoiceAccess() {
  const { search } = useLocation();
  const preview = new URLSearchParams(search).get("state");
  const [access, setAccess] = useState(() => getTownChoiceAccess(preview));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signOut = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      setAccess(await signOutTownChoiceAccount());
    } catch {
      setError("SIGN_OUT_FAILED");
    } finally {
      setLoading(false);
    }
  };
  return { ...access, loading, error, signOut, reload: () => { void signOut(); } };
}