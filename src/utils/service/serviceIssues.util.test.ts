import { ApiDefectSeverity, ApiIssue, ApiRelatedIssues, ApiSloState } from 'api/api.types';
import { ServiceIssuesUtil } from './serviceIssues.util';

const toIssue = (id: string, overrides: Partial<ApiIssue> = {}): ApiIssue =>
  ({
    id,
    name: id,
    hasActiveDiagnosis: true,
    severity: ApiDefectSeverity.Medium,
    peakSeverity: ApiDefectSeverity.Medium,
    fromTime: '2026-12-01T10:00:00Z',
    ...overrides,
  }) as ApiIssue;

const toRelated = (related: Partial<ApiRelatedIssues>): ApiRelatedIssues => ({
  directIssues: [],
  aggregatingIssues: [],
  impactingIssues: [],
  ...related,
});

describe('ServiceIssuesUtil.toServiceIssues', () => {
  it('returns nothing without related issues', () => {
    expect(ServiceIssuesUtil.toServiceIssues(undefined)).toEqual([]);
    expect(ServiceIssuesUtil.toServiceIssues(toRelated({}))).toEqual([]);
  });

  it('lists an issue once, under its closest relation', () => {
    const shared = toIssue('shared');
    const result = ServiceIssuesUtil.toServiceIssues(
      toRelated({ impactingIssues: [shared], aggregatingIssues: [shared], directIssues: [toIssue('own')] })
    );

    expect(result.map((r) => [r.issue.id, r.relation]).sort()).toEqual([
      ['own', 'direct'],
      ['shared', 'aggregating'],
    ]);
  });

  it('puts urgent issues first, then active diagnosis, then the most recent', () => {
    const urgent = toIssue('urgent', { peakSeverity: ApiDefectSeverity.Critical, hasActiveDiagnosis: false });
    const activeOld = toIssue('activeOld', { fromTime: '2026-11-01T10:00:00Z' });
    const activeNew = toIssue('activeNew', { fromTime: '2026-12-02T10:00:00Z' });
    const inactive = toIssue('inactive', { hasActiveDiagnosis: false, fromTime: '2026-12-03T10:00:00Z' });

    const result = ServiceIssuesUtil.toServiceIssues(
      toRelated({ directIssues: [inactive, activeOld, activeNew, urgent] })
    );

    expect(result.map((r) => r.issue.id)).toEqual(['urgent', 'activeNew', 'activeOld', 'inactive']);
  });
});

describe('ServiceIssuesUtil.resolveHealthState', () => {
  const activeIssue = { issue: toIssue('a'), relation: 'direct' as const };
  const inactiveIssue = { issue: toIssue('b', { hasActiveDiagnosis: false }), relation: 'direct' as const };

  it('an active diagnosis wins over everything else', () => {
    const info = ServiceIssuesUtil.resolveHealthState({
      serviceIssues: [activeIssue],
      activeSignalCount: 3,
      slos: [{ state: ApiSloState.Violated }],
    });
    expect(info.state).toBe('activeIssue');
  });

  it('active signals without a diagnosis, even when only an inactive issue remains', () => {
    expect(ServiceIssuesUtil.resolveHealthState({ serviceIssues: [inactiveIssue], activeSignalCount: 2 }).state).toBe(
      'activeSignals'
    );
  });

  it.each([ApiSloState.AtRisk, ApiSloState.Violated])('treats an SLO that is %s like active signals', (state) => {
    expect(
      ServiceIssuesUtil.resolveHealthState({ serviceIssues: [], activeSignalCount: 0, slos: [{ state }] }).state
    ).toBe('activeSignals');
  });

  it('is healthy with no active issue, signals or SLO problems', () => {
    const info = ServiceIssuesUtil.resolveHealthState({
      serviceIssues: [inactiveIssue],
      activeSignalCount: 0,
      slos: [{ state: ApiSloState.Normal }],
    });
    expect(info).toEqual({ state: 'healthy', title: 'No active issues' });
  });
});

describe('ServiceIssuesUtil.getRelationLabel', () => {
  it('explains where the issue is', () => {
    expect(ServiceIssuesUtil.getRelationLabel('direct')).toBe('On this service');
    expect(ServiceIssuesUtil.getRelationLabel('aggregating')).toBe('On a workload of this service');
    expect(ServiceIssuesUtil.getRelationLabel('impacting')).toBe('Caused by another service');
  });
});
