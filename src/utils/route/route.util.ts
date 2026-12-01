import { ApiScope } from 'api/api.types';
import { CauselyCredentials } from 'utils/credentials/CauselyCredentials.singleton';

const CauselyPortalBaseUrl = () => `https://portal.${CauselyCredentials.getInstance().getDomain()}`;

// Paths of the current Causely UI (see the UI's src/routes/route.types.ts).
export enum AppRoute {
  welcome = '/welcome',
  issues = '/issues',
  diagnoses = '/diagnoses',
  topology = '/observe/topology',
  slos = '/observe/slos',
  services = '/observe/services',
}

export enum IssuesTab {
  Active = 'active',
  Historical = 'historical',
  Hidden = 'hidden',
}

export enum IssueSeverityFilter {
  Urgent = 'urgent',
  NonUrgent = 'nonUrgent',
}

// The UI reads list filters from query params prefixed with `cf.`; scope filters use `cf.scopes-<typeName>`.
const FILTER_PREFIX = 'cf.';
const SCOPE_FILTER_PREFIX = `${FILTER_PREFIX}scopes-`;

export class RouteUtil {
  public static getCauselyPortalBaseUrl(): string {
    return CauselyPortalBaseUrl();
  }

  public static getIssuesRoutePath(options?: {
    tab?: IssuesTab;
    severity?: IssueSeverityFilter;
    scopes?: ApiScope[];
  }): string {
    const params = new URLSearchParams();
    params.set('tab', options?.tab ?? IssuesTab.Active);
    if (options?.severity) {
      params.set(`${FILTER_PREFIX}severity`, options.severity);
    }
    (options?.scopes ?? [])
      .filter((scope) => scope.typeValues?.length > 0)
      .forEach((scope) => params.set(`${SCOPE_FILTER_PREFIX}${scope.typeName}`, scope.typeValues.join(',')));

    return `${CauselyPortalBaseUrl()}${AppRoute.issues}?${params.toString()}`;
  }

  public static getIssueRoutePath(issueId: string): string {
    return `${CauselyPortalBaseUrl()}${AppRoute.issues}/${encodeURIComponent(issueId)}`;
  }

  public static getDiagnosisRoutePath(diagnosisId: string): string {
    return `${CauselyPortalBaseUrl()}${AppRoute.diagnoses}/${encodeURIComponent(diagnosisId)}`;
  }

  public static getSingleTopologyRoutePath(entityId: string): string {
    return `${CauselyPortalBaseUrl()}${AppRoute.topology}/${encodeURIComponent(entityId)}`;
  }

  public static getServicesRoute(): string {
    return `${CauselyPortalBaseUrl()}${AppRoute.services}`;
  }
}
