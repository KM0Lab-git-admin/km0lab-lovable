import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface ListStateGateProps {
  loading: boolean;
  error: boolean;
  errorText: string;
  retryLabel: string;
  onRetry: () => void;
  loadingTestId: string;
  children: ReactNode;
}

/** Skeleton and error-with-retry shared by the progress list screens. */
const ListStateGate = ({ loading, error, errorText, retryLabel, onRetry, loadingTestId, children }: ListStateGateProps) => {
  if (loading) return <div aria-busy data-testid={loadingTestId} className="space-y-3">
    <div className="h-10 animate-pulse rounded-2xl bg-muted" />
    {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-24 animate-pulse rounded-3xl bg-muted" />)}
  </div>;
  if (error) return <div role="alert" className="space-y-2 rounded-3xl bg-card p-4 text-center">
    <p className="font-body text-sm text-destructive">{errorText}</p>
    <Button type="button" variant="bubbleLink" onClick={onRetry}>{retryLabel}</Button>
  </div>;
  return <>{children}</>;
};

export default ListStateGate;
