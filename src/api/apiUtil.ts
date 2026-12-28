import { getBackendSrv } from '@grafana/runtime';
import { AppPluginId } from '../constants';

export interface QueryResult<TData> {
  data: TData;
}

type GraphqlError = { message?: string };

type GraphqlResponse<TData> = {
  data?: TData;
  errors?: GraphqlError[];
};

export class ApiUtil {
  /**
   * Posts a GraphQL query through the plugin backend. GraphQL reports failures in an `errors`
   * array on an HTTP 200, so those are turned into a rejection; otherwise a failed query would
   * look like an empty (healthy) result.
   */
  public static async postQuery<TData>(payload: unknown): Promise<QueryResult<TData>> {
    const response: GraphqlResponse<TData> = await getBackendSrv().post(
      `api/plugins/${AppPluginId}/resources/query`,
      payload
    );
    const errors = response?.errors;
    if (Array.isArray(errors) && errors.length > 0) {
      const message = errors
        .map((e) => e?.message)
        .filter(Boolean)
        .join('; ');
      throw new Error(message || 'The Causely API returned an error');
    }
    return response as QueryResult<TData>;
  }

  /** A readable message from a rejected query: a GraphQL error, a backend error or anything else. */
  public static toErrorMessage(error: any, fallback = 'An unknown error occurred'): string {
    if (error?.data?.message) {
      return error.data.error ? `${error.data.error}: ${error.data.message}` : error.data.message;
    }
    return error instanceof Error && error.message ? error.message : fallback;
  }
}
