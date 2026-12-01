import { DEFAULT_MAX_ISSUES, IssuesPanelMode, normalizeOptions } from './issuesPanel.types';

describe('normalizeOptions', () => {
  const scope = { id: 's1', name: 'Team A', scopes: [] } as any;

  it.each([
    ['urgentRcs', IssuesPanelMode.Urgent],
    ['headlines', IssuesPanelMode.Overview],
  ])('migrates the old root cause panel type %s to %s', (panelType, expected) => {
    const options = normalizeOptions({ panelType: panelType as any, apiUserScope: scope });
    expect(options.panelType).toBe(expected);
    expect(options.apiUserScope).toBe(scope);
    expect(options.maxIssues).toBe(DEFAULT_MAX_ISSUES);
  });

  it('keeps current options', () => {
    expect(normalizeOptions({ panelType: IssuesPanelMode.Active, maxIssues: 8 })).toMatchObject({
      panelType: IssuesPanelMode.Active,
      maxIssues: 8,
    });
  });

  it('defaults unknown or missing values', () => {
    expect(normalizeOptions({ panelType: 'other' as any, maxIssues: 0 })).toMatchObject({
      panelType: IssuesPanelMode.Urgent,
      maxIssues: DEFAULT_MAX_ISSUES,
    });
    expect(normalizeOptions(undefined as any).panelType).toBe(IssuesPanelMode.Urgent);
  });
});
