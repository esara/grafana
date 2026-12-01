import { ApiDefect, ApiDefectSeverity, ApiIssue, ApiIssueCount, ApiIssueState } from 'api/api.types';
import { EntityUtil } from 'utils/entity/entity.util';
import { EntityTypeDefs } from 'utils/entityTypeDefs/EntityTypeDefs.singleton';
import { StringsUtil } from 'utils/strings/strings.util';

// Same buckets as the Causely UI: an issue is urgent when it impacted an SLO or degraded 5+ services at any point.
export const URGENT_SEVERITIES: ApiDefectSeverity[] = [ApiDefectSeverity.Critical, ApiDefectSeverity.High];
export const NON_URGENT_SEVERITIES: ApiDefectSeverity[] = [ApiDefectSeverity.Medium, ApiDefectSeverity.Low];

// Severity colors from the Causely UI design tokens (--cui-color-status-*).
export const SEVERITY_COLORS: Record<string, string> = {
  [ApiDefectSeverity.Critical]: '#e5484d',
  [ApiDefectSeverity.High]: '#f76b15',
  [ApiDefectSeverity.Medium]: '#ffc53d',
  [ApiDefectSeverity.Low]: '#d6409f',
};
export const INACTIVE_COLOR = '#8d8d8d';

export type IssueCountsSummary = {
  activeUrgentCount: number;
  activeNonUrgentCount: number;
};

const plural = (count: number, one: string, other: string): string => `${count} ${count === 1 ? one : other}`;

export class IssuesUtil {
  /** Severity used for urgency, matching the UI: peak first, then the primary diagnosis, then current. */
  public static getUrgencySeverity(issue: ApiIssue): ApiDefectSeverity | undefined {
    return issue?.peakSeverity ?? issue?.primaryDefect?.severity ?? issue?.severity;
  }

  public static isUrgent(issue: ApiIssue): boolean {
    return URGENT_SEVERITIES.includes(IssuesUtil.getUrgencySeverity(issue));
  }

  public static getSeverityColor(issue: ApiIssue): string {
    if (!issue?.hasActiveDiagnosis) {
      return INACTIVE_COLOR;
    }
    return SEVERITY_COLORS[IssuesUtil.getUrgencySeverity(issue)] ?? INACTIVE_COLOR;
  }

  public static getDiagnosisDisplayName(defect: ApiDefect): string {
    const entityType = defect.entityType ?? defect.entity?.typeName ?? '';
    const { displayName } = EntityTypeDefs.getInstance().getDefectDef(entityType, defect.name);
    return StringsUtil.isNotBlank(displayName) ? displayName : defect.name;
  }

  /** Title as the UI shows it by default: "<diagnosis> degrading N services". */
  public static getTitle(issue: ApiIssue): string {
    const defect = issue.primaryDefect;
    if (!defect) {
      return StringsUtil.isNotBlank(issue.displayName) ? issue.displayName : issue.name;
    }
    if (StringsUtil.isNotBlank(defect.customDefectName)) {
      return defect.customDefectName.trim();
    }
    const name = IssuesUtil.getDiagnosisDisplayName(defect);
    const serviceCount = defect.serviceCount ?? 0;
    return serviceCount > 0 ? `${name} degrading ${plural(serviceCount, 'service', 'services')}` : name;
  }

  /** "<Entity type> - <entity name>", like the UI's entity context line. */
  public static getEntityLabel(issue: ApiIssue): string {
    const entity = issue.primaryDefect?.entity ?? issue.entity;
    if (!entity) {
      return '';
    }
    return `${StringsUtil.splitCamelCase(entity.typeName)} - ${EntityUtil.simplifyEntityname(entity)}`;
  }

  public static getTags(issue: ApiIssue): string[] {
    const tags: string[] = [IssuesUtil.isUrgent(issue) ? 'Urgent' : 'Non-urgent'];
    tags.push(issue.hasActiveDiagnosis ? 'Active Diagnosis' : 'Inactive Diagnosis');

    const signals = issue.primaryDefect?.activeCount ?? 0;
    if (signals > 0) {
      tags.push(plural(signals, 'Signal', 'Signals'));
    }
    const services = issue.primaryDefect?.serviceCount ?? 0;
    if (services > 0) {
      tags.push(plural(services, 'Degraded Service', 'Degraded Services'));
    }
    return tags;
  }

  /** Active urgent / non-urgent totals, counted the same way as the UI home page. */
  public static toCountsSummary(issueCounts: ApiIssueCount[]): IssueCountsSummary {
    const sum = (severities: ApiDefectSeverity[]) =>
      (issueCounts ?? [])
        .filter(
          (issueCount) =>
            issueCount.state === ApiIssueState.Active &&
            issueCount.severity !== ApiDefectSeverity.Hidden &&
            severities.includes(issueCount.severity)
        )
        .reduce((total, issueCount) => total + (issueCount.count ?? 0), 0);

    return {
      activeUrgentCount: sum(URGENT_SEVERITIES),
      activeNonUrgentCount: sum(NON_URGENT_SEVERITIES),
    };
  }
}
