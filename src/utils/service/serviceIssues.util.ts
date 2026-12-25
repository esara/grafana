import { ApiIssue, ApiRelatedIssues, ApiSloNode, ApiSloState } from 'api/api.types';
import { IssuesUtil } from 'utils/issues/issues.util';

export type IssueRelation = 'direct' | 'aggregating' | 'impacting';

export type ServiceIssue = {
  issue: ApiIssue;
  relation: IssueRelation;
};

export type ServiceHealthState = 'activeIssue' | 'activeSignals' | 'healthy';

export type ServiceHealthStateInfo = {
  state: ServiceHealthState;
  title: string;
};

const HEALTH_STATE_INFO: Record<ServiceHealthState, string> = {
  activeIssue: 'Active diagnosis inferred',
  activeSignals: 'Active signals, no diagnosis yet',
  healthy: 'No active issues',
};

// A service's own issues come before ones caused by other services.
const RELATION_ORDER: Record<IssueRelation, number> = { direct: 0, aggregating: 1, impacting: 2 };

export class ServiceIssuesUtil {
  /**
   * The issues a service is part of, each once (an issue can be reported under several relations; the closest
   * relation wins), urgent first, then active diagnosis first, then most recent, like the Causely UI's issue list.
   */
  public static toServiceIssues(relatedIssues?: ApiRelatedIssues): ServiceIssue[] {
    const byId = new Map<string, ServiceIssue>();
    const add = (issues: ApiIssue[] | undefined, relation: IssueRelation) => {
      (issues ?? []).forEach((issue) => {
        const existing = byId.get(issue.id);
        if (!existing || RELATION_ORDER[relation] < RELATION_ORDER[existing.relation]) {
          byId.set(issue.id, { issue, relation });
        }
      });
    };
    add(relatedIssues?.directIssues, 'direct');
    add(relatedIssues?.aggregatingIssues, 'aggregating');
    add(relatedIssues?.impactingIssues, 'impacting');

    return Array.from(byId.values()).sort((a, b) => {
      const urgency = Number(IssuesUtil.isUrgent(b.issue)) - Number(IssuesUtil.isUrgent(a.issue));
      if (urgency !== 0) {
        return urgency;
      }
      const activity = Number(!!b.issue.hasActiveDiagnosis) - Number(!!a.issue.hasActiveDiagnosis);
      if (activity !== 0) {
        return activity;
      }
      return (b.issue.fromTime ?? '').localeCompare(a.issue.fromTime ?? '');
    });
  }

  /**
   * Same precedence as the Causely UI's service health card: an active diagnosis wins, then active signals
   * (or SLOs at risk or violated) without a diagnosis, otherwise healthy.
   */
  public static resolveHealthState(params: {
    serviceIssues: ServiceIssue[];
    activeSignalCount: number;
    slos?: Array<Pick<ApiSloNode, 'state'>>;
  }): ServiceHealthStateInfo {
    const hasActiveIssue = params.serviceIssues.some(({ issue }) => issue.hasActiveDiagnosis);
    const hasSloAtRisk = (params.slos ?? []).some(
      (slo) => slo.state === ApiSloState.AtRisk || slo.state === ApiSloState.Violated
    );

    const state: ServiceHealthState = hasActiveIssue
      ? 'activeIssue'
      : params.activeSignalCount > 0 || hasSloAtRisk
        ? 'activeSignals'
        : 'healthy';

    return { state, title: HEALTH_STATE_INFO[state] };
  }

  public static getRelationLabel(relation: IssueRelation): string {
    switch (relation) {
      case 'impacting':
        return 'Caused by another service';
      case 'aggregating':
        return 'On a workload of this service';
      default:
        return 'On this service';
    }
  }
}
