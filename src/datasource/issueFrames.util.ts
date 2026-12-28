import { createDataFrame, DataFrame, FieldType } from '@grafana/data';
import { ApiIssue } from 'api/api.types';
import { IssuesUtil } from 'utils/issues/issues.util';
import { RouteUtil } from 'utils/route/route.util';

const toMillis = (time?: string | null): number | null => {
  const millis = time ? Date.parse(time) : NaN;
  return Number.isNaN(millis) ? null : millis;
};

/**
 * Issues as one data frame that works both as a table and as annotations.
 *
 * Grafana's standard annotation fields are `time`, `timeEnd`, `title`, `text` and `tags`: an issue becomes a region
 * from when it started to when it ended, or to the end of the time range while it is still active. The other
 * columns are for tables.
 */
export class IssueFramesUtil {
  public static toFrame(issues: ApiIssue[], params: { rangeTo: number; refId: string }): DataFrame {
    const { rangeTo, refId } = params;

    return createDataFrame({
      refId,
      name: 'Causely issues',
      fields: [
        { name: 'time', type: FieldType.time, values: issues.map((issue) => toMillis(issue.fromTime)) },
        {
          name: 'timeEnd',
          type: FieldType.time,
          values: issues.map((issue) => toMillis(issue.toTime) ?? rangeTo),
        },
        { name: 'title', type: FieldType.string, values: issues.map((issue) => IssuesUtil.getTitle(issue)) },
        {
          name: 'text',
          type: FieldType.string,
          values: issues.map((issue) => IssueFramesUtil.getText(issue)),
        },
        { name: 'tags', type: FieldType.other, values: issues.map((issue) => IssuesUtil.getTags(issue)) },
        { name: 'urgent', type: FieldType.boolean, values: issues.map((issue) => IssuesUtil.isUrgent(issue)) },
        {
          name: 'severity',
          type: FieldType.string,
          values: issues.map((issue) => IssuesUtil.getUrgencySeverity(issue) ?? ''),
        },
        { name: 'state', type: FieldType.string, values: issues.map((issue) => issue.state ?? '') },
        { name: 'entity', type: FieldType.string, values: issues.map((issue) => IssuesUtil.getEntityLabel(issue)) },
        { name: 'entityType', type: FieldType.string, values: issues.map((issue) => issue.entityType ?? '') },
        { name: 'issueId', type: FieldType.string, values: issues.map((issue) => issue.id) },
        {
          name: 'url',
          type: FieldType.string,
          values: issues.map((issue) => RouteUtil.getIssueRoutePath(issue.id)),
          config: { links: [{ title: 'Open in Causely', url: '${__value.raw}', targetBlank: true }] },
        },
      ],
    });
  }

  private static getText(issue: ApiIssue): string {
    const urgency = IssuesUtil.isUrgent(issue) ? 'Urgent' : 'Non-urgent';
    const diagnosis = issue.hasActiveDiagnosis ? 'Active diagnosis' : 'Inactive diagnosis';
    const entity = IssuesUtil.getEntityLabel(issue);

    return [urgency, diagnosis, entity].filter(Boolean).join(' · ');
  }
}
