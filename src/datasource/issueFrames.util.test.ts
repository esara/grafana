import { ApiDefect, ApiDefectSeverity, ApiIssue, ApiIssueState } from 'api/api.types';
import { IssueFramesUtil } from './issueFrames.util';

jest.mock('utils/entityTypeDefs/EntityTypeDefs.singleton', () => ({
  EntityTypeDefs: {
    getInstance: () => ({
      getDefectDef: () => ({ displayName: 'Congestion', description: { summary: '' } }),
    }),
  },
}));
jest.mock('utils/credentials/CauselyCredentials.singleton', () => ({
  CauselyCredentials: { getInstance: () => ({ getDomain: () => 'causely.app' }) },
}));

const FROM = '2026-12-01T10:00:00Z';
const TO = '2026-12-01T12:00:00Z';
const RANGE_TO = Date.parse('2026-12-02T00:00:00Z');

const toIssue = (overrides: Partial<ApiIssue> = {}): ApiIssue =>
  ({
    id: 'i1',
    name: 'Congested',
    state: ApiIssueState.Inactive,
    hasActiveDiagnosis: false,
    peakSeverity: ApiDefectSeverity.Critical,
    fromTime: FROM,
    toTime: TO,
    entityType: 'Service',
    primaryDefect: {
      id: 'd1',
      name: 'Congested',
      entityType: 'Service',
      entity: { id: 'e1', name: 'shop/frontend', typeName: 'Service', labels: [] },
      serviceCount: 2,
      activeCount: 3,
      severity: ApiDefectSeverity.Critical,
    } as ApiDefect,
    ...overrides,
  }) as ApiIssue;

const row = (frame: ReturnType<typeof IssueFramesUtil.toFrame>, index: number) =>
  Object.fromEntries(frame.fields.map((field) => [field.name, field.values[index]]));

describe('IssueFramesUtil.toFrame', () => {
  it('uses the standard annotation fields', () => {
    const frame = IssueFramesUtil.toFrame([toIssue()], { rangeTo: RANGE_TO, refId: 'A' });

    expect(frame.refId).toBe('A');
    expect(frame.length).toBe(1);
    expect(row(frame, 0)).toMatchObject({
      time: Date.parse(FROM),
      timeEnd: Date.parse(TO),
      title: 'Congestion degrading 2 services',
      tags: ['Urgent', 'Inactive Diagnosis', '3 Signals', '2 Degraded Services'],
    });
  });

  it('ends an issue that is still active at the end of the time range', () => {
    const active = toIssue({ toTime: null, state: ApiIssueState.Active, hasActiveDiagnosis: true });
    const frame = IssueFramesUtil.toFrame([active], { rangeTo: RANGE_TO, refId: 'A' });

    expect(row(frame, 0).timeEnd).toBe(RANGE_TO);
  });

  it('has table columns for urgency, entity and a link to the issue', () => {
    const frame = IssueFramesUtil.toFrame([toIssue()], { rangeTo: RANGE_TO, refId: 'A' });

    expect(row(frame, 0)).toMatchObject({
      urgent: true,
      severity: ApiDefectSeverity.Critical,
      state: ApiIssueState.Inactive,
      issueId: 'i1',
      entityType: 'Service',
      entity: 'Service - frontend',
      url: 'https://portal.causely.app/issues/i1',
    });
  });

  it('marks medium and low issues as non-urgent', () => {
    const frame = IssueFramesUtil.toFrame([toIssue({ peakSeverity: ApiDefectSeverity.Medium })], {
      rangeTo: RANGE_TO,
      refId: 'A',
    });
    expect(row(frame, 0).urgent).toBe(false);
    expect((row(frame, 0).tags as string[])[0]).toBe('Non-urgent');
  });

  it('returns an empty frame without issues', () => {
    expect(IssueFramesUtil.toFrame([], { rangeTo: RANGE_TO, refId: 'A' }).length).toBe(0);
  });
});
