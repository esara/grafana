import { useMemo } from 'react';
import { ApiUserScope } from 'api/api.types';
import { ReplaceVariables, ScopeVariablesUtil, VariableScopeMapping } from 'utils/scope/scopeVariables.util';

type ScopedOptions = {
  apiUserScope?: ApiUserScope;
  variableScopes?: VariableScopeMapping[];
};

/**
 * The panel options with `apiUserScope` replaced by the saved scope narrowed by dashboard variables.
 *
 * The data hooks refetch whenever their scope object changes, and Grafana re-renders panels all the time, so the
 * scope object only changes when the resolved scopes (or the saved scope) change.
 */
export const useScopedOptions = <T extends ScopedOptions>(options: T, replaceVariables?: ReplaceVariables): T => {
  const savedScope = options?.apiUserScope;
  const hasVariables = (options?.variableScopes ?? []).length > 0;
  const scopesKey = JSON.stringify(
    ScopeVariablesUtil.resolveScopes({
      savedScopes: savedScope?.scopes,
      mappings: options?.variableScopes,
      replaceVariables,
    })
  );

  const scope = useMemo(
    () => (hasVariables ? ({ ...savedScope, scopes: JSON.parse(scopesKey) } as ApiUserScope) : savedScope),
    [hasVariables, savedScope, scopesKey]
  );

  return scope === savedScope ? options : { ...options, apiUserScope: scope };
};
