import { ApiScope } from 'api/api.types';

/** One dashboard-variable-driven scope: e.g. { typeName: 'k8s.namespace.name', value: '$namespace' }. */
export type VariableScopeMapping = {
  typeName: string;
  value: string;
};

/** Grafana's `replaceVariables` panel prop. */
export type ReplaceVariables = (value: string, scopedVars?: any, format?: string | ((v: any) => string)) => string;

// Scope types a dashboard variable can drive. Matches the scope types the Causely UI offers.
export const VARIABLE_SCOPE_TYPES: Array<{ label: string; value: string }> = [
  { label: 'Kubernetes cluster', value: 'k8s.cluster.name' },
  { label: 'Kubernetes namespace', value: 'k8s.namespace.name' },
  { label: 'Cluster', value: 'causely.ai/cluster' },
  { label: 'Namespace', value: 'causely.ai/namespace' },
  { label: 'Service', value: 'causely.ai/service' },
  { label: 'Team', value: 'causely.ai/team' },
  { label: 'Environment', value: 'causely.ai/environment' },
  { label: 'Project', value: 'causely.ai/project' },
];

const ALL_VALUE = '$__all';

export class ScopeVariablesUtil {
  /**
   * The scopes for a panel: the saved Causely scope, narrowed by dashboard variables.
   *
   * A variable replaces the saved scope's values of the same type, so a dashboard with a `namespace` variable shows
   * the selected namespaces even when the saved scope names others. A variable that is unresolved, empty or set to
   * "All" adds no filter, so the panel falls back to the saved scope for that type.
   */
  public static resolveScopes(params: {
    savedScopes?: ApiScope[];
    mappings?: VariableScopeMapping[];
    replaceVariables?: ReplaceVariables;
  }): ApiScope[] {
    const { savedScopes = [], mappings = [], replaceVariables } = params;
    const fromVariables = new Map<string, string[]>();

    mappings.forEach((mapping) => {
      const template = mapping?.value?.trim();
      if (!mapping?.typeName || !template || !replaceVariables) {
        return;
      }
      const resolved = replaceVariables(template, undefined, 'csv').trim();
      const isUnresolved = resolved === template && template.includes('$');
      if (!resolved || isUnresolved || resolved.includes(ALL_VALUE)) {
        return;
      }
      const values = resolved
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
      if (values.length > 0) {
        fromVariables.set(mapping.typeName, [...(fromVariables.get(mapping.typeName) ?? []), ...values]);
      }
    });

    const kept = savedScopes.filter((scope) => !fromVariables.has(scope.typeName));
    const added = Array.from(fromVariables.entries()).map(
      ([typeName, typeValues]) => ({ typeName, typeValues: Array.from(new Set(typeValues)) }) as ApiScope
    );

    return [...kept, ...added];
  }
}
