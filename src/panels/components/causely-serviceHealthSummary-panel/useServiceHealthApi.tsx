import { useState, useEffect, useCallback } from 'react';
import { ApiIssueState, ApiQueryEntityTypeCountsArgs } from 'api/api.types';
import { QueryEntityTypeCounts } from 'api/graphql/queries/queryEntityTypeCounts';
import { QueryIssueCounts } from 'api/graphql/queries/queryIssues';
import { IssueCountsSummary, IssuesUtil } from 'utils/issues/issues.util';
import { EntityHealthCardsUtil } from './entityHealthCards.util';
import { EntityHealthCardData } from './entityHealthCard.component';

const entityCountVariables: ApiQueryEntityTypeCountsArgs = {
  entityFilter: {
    entityTypes: ['Service'],
  },
};

const REFRESH_INTERVAL_MS = 60000;

export const useServiceHealthApi = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<EntityHealthCardData[]>([]);
  const [issueCounts, setIssueCounts] = useState<IssueCountsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [entityResponse, issueResponse] = await Promise.all([
        QueryEntityTypeCounts(entityCountVariables),
        QueryIssueCounts({ filter: { state: ApiIssueState.Active } }),
      ]);

      setData(EntityHealthCardsUtil.toEntityHealthCardDataList(entityResponse?.data?.entityTypeCounts ?? []));
      setIssueCounts(IssuesUtil.toCountsSummary(issueResponse?.data?.issueCounts ?? []));
      setError(null);
    } catch (err: any) {
      setError(err?.data?.message ?? (err instanceof Error ? err.message : 'An unknown error occurred'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [fetchData]);

  return { isLoading, data, issueCounts, error, fetchData };
};
