import { IssueSeverityFilter, IssuesTab, RouteUtil } from './route.util';

jest.mock('utils/credentials/CauselyCredentials.singleton', () => ({
  CauselyCredentials: { getInstance: () => ({ getDomain: () => 'causely.app' }) },
}));

describe('RouteUtil', () => {
  it('links to the active issues list by default', () => {
    expect(RouteUtil.getIssuesRoutePath()).toBe('https://portal.causely.app/issues?tab=active');
  });

  it('adds the severity and scope filters the UI reads', () => {
    const url = new URL(
      RouteUtil.getIssuesRoutePath({
        tab: IssuesTab.Active,
        severity: IssueSeverityFilter.Urgent,
        scopes: [
          { typeName: 'k8s.namespace.name', typeValues: ['shop', 'payments'] },
          { typeName: 'k8s.cluster.name', typeValues: [] },
        ],
      })
    );
    expect(url.pathname).toBe('/issues');
    expect(url.searchParams.get('tab')).toBe('active');
    expect(url.searchParams.get('cf.severity')).toBe('urgent');
    expect(url.searchParams.get('cf.scopes-k8s.namespace.name')).toBe('shop,payments');
    expect(url.searchParams.has('cf.scopes-k8s.cluster.name')).toBe(false);
  });

  it('links to an issue, a diagnosis and an entity', () => {
    expect(RouteUtil.getIssueRoutePath('abc')).toBe('https://portal.causely.app/issues/abc');
    expect(RouteUtil.getDiagnosisRoutePath('d/1')).toBe('https://portal.causely.app/diagnoses/d%2F1');
    expect(RouteUtil.getSingleTopologyRoutePath('e1')).toBe('https://portal.causely.app/observe/topology/e1');
  });
});
