import { ApiEntityRelatedIssues, ApiQueryEntityRelatedIssuesArgs } from 'api/api.types';
import { ApiUtil, QueryResult } from 'api/apiUtil';
import { EntityRelatedIssuesSchema } from '../schemas/entityRelatedIssues.schema';

export type GetEntityRelatedIssuesQueryData = {
  entityRelatedIssues: ApiEntityRelatedIssues[];
};

export const QueryEntityRelatedIssues = (
  variables: ApiQueryEntityRelatedIssuesArgs
): Promise<QueryResult<GetEntityRelatedIssuesQueryData>> => {
  return ApiUtil.postQuery<GetEntityRelatedIssuesQueryData>({
    operationName: 'entityRelatedIssues',
    variables,
    query: EntityRelatedIssuesSchema,
  });
};
