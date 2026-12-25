import { ApiIssueConnection, ApiIssueCount, ApiQueryIssueCountsArgs, ApiQueryIssuesArgs } from 'api/api.types';
import { ApiUtil, QueryResult } from 'api/apiUtil';
import { IssueCountsSchema, IssuesSchema } from '../schemas/issues.schema';

export type GetIssuesQueryData = {
  issues: ApiIssueConnection;
};

export type GetIssueCountsQueryData = {
  issueCounts: ApiIssueCount[];
};

export const QueryIssues = (variables: ApiQueryIssuesArgs): Promise<QueryResult<GetIssuesQueryData>> => {
  return ApiUtil.postQuery<GetIssuesQueryData>({
    operationName: 'issues',
    variables,
    query: IssuesSchema,
  });
};

export const QueryIssueCounts = (variables: ApiQueryIssueCountsArgs): Promise<QueryResult<GetIssueCountsQueryData>> => {
  return ApiUtil.postQuery<GetIssueCountsQueryData>({
    operationName: 'issueCounts',
    variables,
    query: IssueCountsSchema,
  });
};
