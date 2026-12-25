import { ApiDefectSeverity, ApiIssueState } from 'api/api.types';
import { CauselyDataSource } from './datasource';

jest.mock('@grafana/runtime', () => ({
  getTemplateSrv: () => ({
    replace: (value: string, vars: Record<string, { value: string }> = {}) =>
      value.replace(/\$(\w+)/g, (match, name) => vars[name]?.value ?? match),
  }),
  getBackendSrv: () => ({ post: jest.fn() }),
}));

const RANGE = { from: Date.parse('2026-12-01T00:00:00Z'), to: Date.parse('2026-12-02T00:00:00Z') };

const datasource = () => new CauselyDataSource({ id: 1, uid: 'u', name: 'Causely', type: 'x', meta: {} } as any);

describe('CauselyDataSource.buildFilter', () => {
  it('queries the dashboard time range', () => {
    const filter = datasource().buildFilter({ refId: 'A' }, RANGE);

    expect(filter.startTime).toBe('2026-12-01T00:00:00.000Z');
    expect(filter.endTime).toBe('2026-12-02T00:00:00.000Z');
  });

  it('defaults to all states and urgencies, without a scope', () => {
    const filter = datasource().buildFilter({ refId: 'A' }, RANGE);

    expect(filter.state).toBe(ApiIssueState.All);
    expect(filter.peakSeverities).toBeUndefined();
    expect(filter.scopesFilter).toEqual({ scopes: [] });
  });

  it.each([
    ['urgent', [ApiDefectSeverity.Critical, ApiDefectSeverity.High]],
    ['nonUrgent', [ApiDefectSeverity.Medium, ApiDefectSeverity.Low]],
  ] as const)('filters %s issues by peak severity', (urgency, severities) => {
    const filter = datasource().buildFilter({ refId: 'A', urgency }, RANGE);
    expect([...(filter.peakSeverities ?? [])].sort()).toEqual([...severities].sort());
  });

  it('maps the state choice', () => {
    expect(datasource().buildFilter({ refId: 'A', state: 'active' }, RANGE).state).toBe(ApiIssueState.Active);
    expect(datasource().buildFilter({ refId: 'A', state: 'inactive' }, RANGE).state).toBe(ApiIssueState.Inactive);
  });

  it('resolves dashboard variables in the scope', () => {
    const filter = datasource().buildFilter(
      { refId: 'A', scopes: [{ typeName: 'k8s.namespace.name', value: '$namespace' }] },
      RANGE,
      { namespace: { value: 'robot-shop' } }
    );

    expect(filter.scopesFilter).toEqual({
      scopes: [{ typeName: 'k8s.namespace.name', typeValues: ['robot-shop'] }],
    });
  });
});
