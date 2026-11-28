import { useEffect, useState } from "react";
import { useLang } from "@/contexts/LangContext";
import { useSearchParams } from "react-router-dom";
import { getLegalDocument } from "@/services/legalDocuments";
import type { LegalDocumentContent, LegalDocumentId } from "@/types/legal";

export const useLegalDocument = (id: LegalDocumentId) => {
  const { lang } = useLang();
  const [searchParams] = useSearchParams();
  const previewState = searchParams.get("state");
  const [revision, setRevision] = useState(0);
  const [document, setDocument] = useState<LegalDocumentContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setDocument(null);
    setError(null);
    setLoading(true);
    if (previewState === "loading") return () => { active = false; };
    void getLegalDocument(id, lang, previewState)
      .then(result => {
        if (!active) return;
        setDocument(result);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("legal_document_unavailable");
        setLoading(false);
      });
    return () => { active = false; };
  }, [id, lang, revision, previewState]);

  return { document, loading, error, reload: () => setRevision(value => value + 1) };
};
