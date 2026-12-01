import { useCallback, useEffect, useState } from 'react';
import { ApiDefectSeverity, ApiIssue, ApiIssueFilter, ApiIssueState, ApiUserScope } from 'api/api.types';
import { QueryIssueCounts, QueryIssues } from 'api/graphql/queries/queryIssues';
import { IssueCountsSummary, IssuesUtil, NON_URGENT_SEVERITIES, URGENT_SEVERITIES } from 'utils/issues/issues.util';
import { TimeOption, TimeUtil } from 'utils/time/time.util';
import { IssuesPanelMode } from './issuesPanel.types';

const REFRESH_INTERVAL_MS = 30000;

export type IssueList = {
  issues: ApiIssue[];
  totalCount: number;
};

export type IssuesPanelData = {
  counts: IssueCountsSummary;
  urgent: IssueList;
  nonUrgent: IssueList;
};

const EMPTY_LIST: IssueList = { issues: [], totalCount: 0 };

const toErrorMessage = (error: any): string => {
  if (error?.data?.message) {
    return error.data.error ? `${error.data.error}: ${error.data.message}` : error.data.message;
  }
  return error instanceof Error ? error.message : 'Failed to load issues';
};

/**
 * Active issues for a scope, fetched the way the Causely UI home page does: counts from `issueCounts`,
 * lists from `issues` filtered by peak severity over the last 7 days. The API already orders issues
 * (active diagnosis first, then peak severity, then most recent).
 */
const fetchIssueList = async (
  scope: ApiUserScope,
  severities: ApiDefectSeverity[],
  first: number
): Promise<IssueList> => {
  const filter: ApiIssueFilter = {
    state: ApiIssueState.Active,
    startTime: TimeUtil.getStartTime(TimeOption.SEVEN_DAY),
    peakSeverities: severities,
    scopesFilter: { scopes: scope?.scopes ?? [] },
  };
  const response = await QueryIssues({ filter, first });
  const connection = response?.data?.issues;
  // Like the UI, skip issues that have no primary diagnosis yet.
  const issues = (connection?.edges ?? [])
    .map((edge) => edge.node as ApiIssue)
    .filter((issue) => !!issue?.primaryDefect);

  return {
    issues: issues.slice(0, first),
    totalCount: issues.length > 0 ? (connection?.totalCount ?? issues.length) : 0,
  };
};

export const useIssuesPanelApi = (mode: IssuesPanelMode, scope: ApiUserScope, maxIssues: number) => {
  const [data, setData] = useState<IssuesPanelData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const countsResponse = await QueryIssueCounts({
        filter: { state: ApiIssueState.Active, scopesFilter: { scopes: scope?.scopes ?? [] } },
      });
      const counts = IssuesUtil.toCountsSummary(countsResponse?.data?.issueCounts ?? []);

      const urgentPageSize = mode === IssuesPanelMode.Overview ? 1 : maxIssues;
      const [urgent, nonUrgent] = await Promise.all([
        counts.activeUrgentCount > 0 ? fetchIssueList(scope, URGENT_SEVERITIES, urgentPageSize) : EMPTY_LIST,
        mode === IssuesPanelMode.Active && counts.activeNonUrgentCount > 0
          ? fetchIssueList(scope, NON_URGENT_SEVERITIES, maxIssues)
          : EMPTY_LIST,
      ]);

      setData({ counts, urgent, nonUrgent });
      setError(null);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [mode, scope, maxIssues]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { data, isLoading, error };
};
