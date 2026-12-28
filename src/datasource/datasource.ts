import {
  CoreApp,
  DataQueryRequest,
  DataQueryResponse,
  DataSourceApi,
  DataSourceInstanceSettings,
  QueryEditorProps,
} from '@grafana/data';
import { getTemplateSrv } from '@grafana/runtime';
import { ApiDefectSeverity, ApiIssue, ApiIssueFilter, ApiIssueState } from 'api/api.types';
import { QueryIssues } from 'api/graphql/queries/queryIssues';
import { NON_URGENT_SEVERITIES, URGENT_SEVERITIES } from 'utils/issues/issues.util';
import { ScopeVariablesUtil } from 'utils/scope/scopeVariables.util';
import { IssueFramesUtil } from './issueFrames.util';
import { CauselyQuery, DEFAULT_QUERY, IssueStateFilter, IssueUrgencyFilter, MAX_LIMIT } from './types';

const STATE: Record<IssueStateFilter, ApiIssueState> = {
  active: ApiIssueState.Active,
  inactive: ApiIssueState.Inactive,
  all: ApiIssueState.All,
};

const SEVERITIES: Record<IssueUrgencyFilter, ApiDefectSeverity[] | undefined> = {
  all: undefined,
  urgent: URGENT_SEVERITIES,
  nonUrgent: NON_URGENT_SEVERITIES,
};

export type CauselyQueryEditorProps = QueryEditorProps<CauselyDataSource, CauselyQuery>;

export class CauselyDataSource extends DataSourceApi<CauselyQuery> {
  // Turns on Grafana's standard annotation support: the query's frames are used as annotations.
  annotations = {};

  constructor(instanceSettings: DataSourceInstanceSettings) {
    super(instanceSettings);
  }

  getDefaultQuery(_app: CoreApp): Partial<CauselyQuery> {
    return DEFAULT_QUERY;
  }

  filterQuery(query: CauselyQuery): boolean {
    return !query.hide;
  }

  /** The `issues` filter for a query over a time range. Issues overlapping the range are returned. */
  buildFilter(query: CauselyQuery, range: { from: number; to: number }, scopedVars?: any): ApiIssueFilter {
    const templateSrv = getTemplateSrv();
    const scopes = ScopeVariablesUtil.resolveScopes({
      mappings: query.scopes,
      replaceVariables: (value, vars, format) => templateSrv.replace(value, { ...scopedVars, ...vars }, format as any),
    });

    return {
      state: STATE[query.state ?? DEFAULT_QUERY.state],
      peakSeverities: SEVERITIES[query.urgency ?? DEFAULT_QUERY.urgency],
      startTime: new Date(range.from).toISOString(),
      endTime: new Date(range.to).toISOString(),
      scopesFilter: { scopes },
    };
  }

  async query(request: DataQueryRequest<CauselyQuery>): Promise<DataQueryResponse> {
    const from = request.range.from.valueOf();
    const to = request.range.to.valueOf();

    const data = await Promise.all(
      request.targets.filter(this.filterQuery).map(async (query) => {
        const limit = Math.min(Math.max(query.limit ?? DEFAULT_QUERY.limit, 1), MAX_LIMIT);
        const response = await QueryIssues({
          filter: this.buildFilter(query, { from, to }, request.scopedVars),
          first: limit,
        });
        // Like the Causely UI, skip issues that have no primary diagnosis yet.
        const issues = (response?.data?.issues?.edges ?? [])
          .map((edge) => edge.node as ApiIssue)
          .filter((issue) => !!issue?.primaryDefect);

        return IssueFramesUtil.toFrame(issues, { rangeTo: to, refId: query.refId });
      })
    );

    return { data };
  }

  async testDatasource() {
    try {
      const now = Date.now();
      await QueryIssues({
        filter: this.buildFilter({ refId: 'test', state: 'active' }, { from: now - 3600000, to: now }),
        first: 1,
      });
      return { status: 'success', message: 'Connected to Causely.' };
    } catch (error: any) {
      const detail = error?.data?.message ?? error?.message ?? 'Unknown error';
      return {
        status: 'error',
        message: `Could not reach Causely: ${detail}. Check the credentials on the Causely app configuration page.`,
      };
    }
  }
}
