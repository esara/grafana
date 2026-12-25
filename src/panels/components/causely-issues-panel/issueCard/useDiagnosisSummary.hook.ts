import { useEffect, useRef, useState } from 'react';
import { ApiUtil } from 'api/apiUtil';

// Only the fields the card shows, so the query does not depend on the rest of the evidence shape.
const DiagnosisSummarySchema = `query defectEvidence($defectId: String!) {
    defectEvidence(defectId: $defectId) {
        summary
        remediation
    }
}`;

export type DiagnosisSummary = {
  summary?: string;
  remediation?: string;
};

type DiagnosisSummaryQueryData = {
  defectEvidence: DiagnosisSummary;
};

/** Loads the primary diagnosis's summary and remediation once the card is expanded. */
export const useDiagnosisSummary = (diagnosisId: string | undefined, enabled: boolean) => {
  const [data, setData] = useState<DiagnosisSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const loadedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled || !diagnosisId || loadedIdRef.current === diagnosisId) {
      return undefined;
    }
    let cancelled = false;
    setIsLoading(true);
    setFailed(false);
    ApiUtil.postQuery<DiagnosisSummaryQueryData>({
      operationName: 'defectEvidence',
      variables: { defectId: diagnosisId },
      query: DiagnosisSummarySchema,
    })
      .then((response) => {
        if (!cancelled) {
          loadedIdRef.current = diagnosisId;
          setData(response?.data?.defectEvidence ?? {});
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [diagnosisId, enabled]);

  return { data, isLoading, failed };
};
