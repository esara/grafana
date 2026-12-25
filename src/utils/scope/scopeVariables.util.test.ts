import { ApiScope } from 'api/api.types';
import { ReplaceVariables, ScopeVariablesUtil } from './scopeVariables.util';

const NAMESPACE = 'k8s.namespace.name';
const CLUSTER = 'k8s.cluster.name';

const scope = (typeName: string, ...typeValues: string[]) => ({ typeName, typeValues }) as ApiScope;

// A tiny stand-in for Grafana's replaceVariables: replaces $name with the given value, leaves unknown ones as is.
const replacing =
  (values: Record<string, string>): ReplaceVariables =>
  (template) =>
    template.replace(/\$(\w+)/g, (match, name) => values[name] ?? match);

describe('ScopeVariablesUtil.resolveScopes', () => {
  it('keeps the saved scopes when there are no mappings', () => {
    const saved = [scope(CLUSTER, 'prod')];
    expect(ScopeVariablesUtil.resolveScopes({ savedScopes: saved, replaceVariables: replacing({}) })).toEqual(saved);
  });

  it('adds a scope from a variable', () => {
    const result = ScopeVariablesUtil.resolveScopes({
      mappings: [{ typeName: NAMESPACE, value: '$namespace' }],
      replaceVariables: replacing({ namespace: 'robot-shop' }),
    });
    expect(result).toEqual([scope(NAMESPACE, 'robot-shop')]);
  });

  it('replaces saved values of the same type and keeps the other types', () => {
    const result = ScopeVariablesUtil.resolveScopes({
      savedScopes: [scope(NAMESPACE, 'other'), scope(CLUSTER, 'prod')],
      mappings: [{ typeName: NAMESPACE, value: '$namespace' }],
      replaceVariables: replacing({ namespace: 'robot-shop' }),
    });
    expect(result).toEqual([scope(CLUSTER, 'prod'), scope(NAMESPACE, 'robot-shop')]);
  });

  it('splits multi-value variables and drops duplicates', () => {
    const result = ScopeVariablesUtil.resolveScopes({
      mappings: [{ typeName: NAMESPACE, value: '$namespace' }],
      replaceVariables: replacing({ namespace: 'a, b,a' }),
    });
    expect(result).toEqual([scope(NAMESPACE, 'a', 'b')]);
  });

  it.each([
    ['unresolved', {}],
    ['empty', { namespace: '' }],
    ['All', { namespace: '$__all' }],
  ])('adds no filter for a variable that is %s, so the saved scope applies', (_name, values) => {
    const saved = [scope(NAMESPACE, 'saved')];
    const result = ScopeVariablesUtil.resolveScopes({
      savedScopes: saved,
      mappings: [{ typeName: NAMESPACE, value: '$namespace' }],
      replaceVariables: replacing(values),
    });
    expect(result).toEqual(saved);
  });

  it('ignores incomplete mappings', () => {
    const saved = [scope(NAMESPACE, 'saved')];
    const result = ScopeVariablesUtil.resolveScopes({
      savedScopes: saved,
      mappings: [
        { typeName: '', value: '$namespace' },
        { typeName: NAMESPACE, value: '  ' },
      ],
      replaceVariables: replacing({ namespace: 'x' }),
    });
    expect(result).toEqual(saved);
  });

  it('accepts a literal value that is not a variable', () => {
    const result = ScopeVariablesUtil.resolveScopes({
      mappings: [{ typeName: CLUSTER, value: 'prod' }],
      replaceVariables: replacing({}),
    });
    expect(result).toEqual([scope(CLUSTER, 'prod')]);
  });
});
