import { DataQuery } from '@grafana/schema';
import { VariableScopeMapping } from 'utils/scope/scopeVariables.util';

export type IssueStateFilter = 'active' | 'all' | 'inactive';
export type IssueUrgencyFilter = 'all' | 'urgent' | 'nonUrgent';

export interface CauselyQuery extends DataQuery {
  /** Which issues: active now, historical, or both. */
  state?: IssueStateFilter;
  urgency?: IssueUrgencyFilter;
  /** Dashboard variables narrowing the scope, e.g. { typeName: 'k8s.namespace.name', value: '$namespace' }. */
  scopes?: VariableScopeMapping[];
  /** Most issues returned. */
  limit?: number;
}

export const DEFAULT_QUERY: Required<Pick<CauselyQuery, 'state' | 'urgency' | 'limit'>> = {
  state: 'all',
  urgency: 'all',
  limit: 100,
};

export const MAX_LIMIT = 500;
