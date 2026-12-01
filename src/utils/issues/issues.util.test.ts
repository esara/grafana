import { ApiDefect, ApiDefectSeverity, ApiIssue, ApiIssueCount, ApiIssueState } from 'api/api.types';
import { INACTIVE_COLOR, IssuesUtil, SEVERITY_COLORS } from './issues.util';

jest.mock('utils/entityTypeDefs/EntityTypeDefs.singleton', () => ({
  EntityTypeDefs: {
    getInstance: () => ({
      getDefectDef: (_entityType: string, defectName: string) => ({
        displayName: defectName === 'Congested' ? 'Congestion' : '',
        description: { summary: '' },
      }),
    }),
  },
}));

const toDefect = (overrides: Partial<ApiDefect> = {}): ApiDefect =>
  ({
    id: 'd1',
    name: 'Congested',
    entityType: 'Service',
    entity: { id: 'e1', name: 'shop/frontend', typeName: 'Service', labels: [] },
    serviceCount: 0,
    activeCount: 0,
    severity: ApiDefectSeverity.Medium,
    ...overrides,
  }) as ApiDefect;

const toIssue = (overrides: Partial<ApiIssue> = {}): ApiIssue =>
  ({
    id: 'i1',
    name: 'Congested',
    displayName: 'Congested issue',
    hasActiveDiagnosis: true,
    severity: ApiDefectSeverity.Medium,
    peakSeverity: ApiDefectSeverity.Medium,
    primaryDefect: toDefect(),
    ...overrides,
  }) as ApiIssue;

describe('IssuesUtil', () => {
  describe('isUrgent', () => {
    it.each([
      [ApiDefectSeverity.Critical, true],
      [ApiDefectSeverity.High, true],
      [ApiDefectSeverity.Medium, false],
      [ApiDefectSeverity.Low, false],
    ])('peak severity %s -> urgent %s', (peakSeverity, expected) => {
      expect(IssuesUtil.isUrgent(toIssue({ peakSeverity }))).toBe(expected);
    });

    it('falls back to the primary diagnosis severity when peak severity is missing', () => {
      const issue = toIssue({ peakSeverity: undefined, primaryDefect: toDefect({ severity: ApiDefectSeverity.High }) });
      expect(IssuesUtil.isUrgent(issue)).toBe(true);
    });
  });

  describe('getSeverityColor', () => {
    it('uses the severity color while the diagnosis is active', () => {
      expect(IssuesUtil.getSeverityColor(toIssue({ peakSeverity: ApiDefectSeverity.Critical }))).toBe(
        SEVERITY_COLORS.Critical
      );
    });

    it('is gray once the diagnosis is inactive', () => {
      const issue = toIssue({ peakSeverity: ApiDefectSeverity.Critical, hasActiveDiagnosis: false });
      expect(IssuesUtil.getSeverityColor(issue)).toBe(INACTIVE_COLOR);
    });
  });

  describe('getTitle', () => {
    it('names the diagnosis and the degraded services, like the UI', () => {
      expect(IssuesUtil.getTitle(toIssue({ primaryDefect: toDefect({ serviceCount: 3 }) }))).toBe(
        'Congestion degrading 3 services'
      );
      expect(IssuesUtil.getTitle(toIssue({ primaryDefect: toDefect({ serviceCount: 1 }) }))).toBe(
        'Congestion degrading 1 service'
      );
    });

    it('uses the diagnosis name alone when no service is degraded', () => {
      expect(IssuesUtil.getTitle(toIssue())).toBe('Congestion');
    });

    it('prefers a custom diagnosis name', () => {
      expect(IssuesUtil.getTitle(toIssue({ primaryDefect: toDefect({ customDefectName: ' Disk full ' }) }))).toBe(
        'Disk full'
      );
    });

    it('falls back to the issue name without a primary diagnosis', () => {
      expect(IssuesUtil.getTitle(toIssue({ primaryDefect: undefined }))).toBe('Congested issue');
    });

    it('falls back to the raw diagnosis name when no display name is defined', () => {
      expect(IssuesUtil.getTitle(toIssue({ primaryDefect: toDefect({ name: 'Unknown' }) }))).toBe('Unknown');
    });
  });

  describe('getTags', () => {
    it('lists urgency, diagnosis activity, signals and degraded services', () => {
      const issue = toIssue({
        peakSeverity: ApiDefectSeverity.High,
        primaryDefect: toDefect({ activeCount: 4, serviceCount: 1 }),
      });
      expect(IssuesUtil.getTags(issue)).toEqual(['Urgent', 'Active Diagnosis', '4 Signals', '1 Degraded Service']);
    });

    it('omits zero counts', () => {
      expect(IssuesUtil.getTags(toIssue({ hasActiveDiagnosis: false }))).toEqual(['Non-urgent', 'Inactive Diagnosis']);
    });
  });

  describe('toCountsSummary', () => {
    it('sums active counts by urgency and ignores hidden and inactive issues', () => {
      const counts: ApiIssueCount[] = [
        { count: 2, state: ApiIssueState.Active, severity: ApiDefectSeverity.Critical },
        { count: 1, state: ApiIssueState.Active, severity: ApiDefectSeverity.High },
        { count: 5, state: ApiIssueState.Active, severity: ApiDefectSeverity.Low },
        { count: 7, state: ApiIssueState.Active, severity: ApiDefectSeverity.Hidden },
        { count: 9, state: ApiIssueState.Inactive, severity: ApiDefectSeverity.Critical },
      ];
      expect(IssuesUtil.toCountsSummary(counts)).toEqual({ activeUrgentCount: 3, activeNonUrgentCount: 5 });
    });

    it('handles an empty response', () => {
      expect(IssuesUtil.toCountsSummary([])).toEqual({ activeUrgentCount: 0, activeNonUrgentCount: 0 });
    });
  });
});
