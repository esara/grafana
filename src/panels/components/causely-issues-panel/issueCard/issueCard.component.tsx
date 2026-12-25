import React, { useState } from 'react';
import { getTypography } from 'utils/theme/typography.util';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { Button, LoadingPlaceholder, TextLink, useStyles2 } from '@grafana/ui';
import { ApiIssue } from 'api/api.types';
import { CuiTag } from 'sdk/tag/cuiTag.component';
import { IssuesUtil } from 'utils/issues/issues.util';
import { IntlUtil } from 'utils/intl/intl.util';
import { RouteUtil } from 'utils/route/route.util';
import { StringsUtil } from 'utils/strings/strings.util';
import { TimeUtil } from 'utils/time/time.util';
import { EntityTypeDefs } from 'utils/entityTypeDefs/EntityTypeDefs.singleton';
import { useDiagnosisSummary } from './useDiagnosisSummary.hook';

const getStyles = (theme: GrafanaTheme2) => ({
  card: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.5),
    padding: theme.spacing(1, 1.5),
    background: theme.colors.background.secondary,
    borderRadius: theme.shape.radius.default,
    borderLeft: '4px solid',
  }),
  header: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing(1),
  }),
  title: css({
    fontWeight: theme.typography.fontWeightMedium,
    fontSize: getTypography(theme).base.fontSize,
  }),
  tags: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(0.5),
  }),
  meta: css({
    color: theme.colors.text.secondary,
    fontSize: getTypography(theme).sm.fontSize,
  }),
  diagnosis: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.5),
    paddingTop: theme.spacing(0.5),
    fontSize: getTypography(theme).sm.fontSize,
  }),
  label: css({
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeightMedium,
  }),
  toggle: css({
    alignSelf: 'flex-start',
  }),
  urgentTag: css({
    color: '#fff !important',
  }),
});

const getStartedLabel = (issue: ApiIssue): string => {
  if (StringsUtil.isBlank(issue.fromTime)) {
    return '';
  }
  return `Started ${IntlUtil.toRelativeScaledTime(TimeUtil.fromISO(issue.fromTime).toJSDate())}`;
};

export const IssueCard = ({ issue }: { issue: ApiIssue }) => {
  const styles = useStyles2(getStyles);
  const [isExpanded, setIsExpanded] = useState(false);
  const diagnosis = issue.primaryDefect;
  const { data: diagnosisSummary, isLoading, failed } = useDiagnosisSummary(diagnosis?.id, isExpanded);

  const color = IssuesUtil.getSeverityColor(issue);
  const [urgencyTag, ...otherTags] = IssuesUtil.getTags(issue);
  const meta = [IssuesUtil.getEntityLabel(issue), getStartedLabel(issue)].filter(StringsUtil.isNotBlank).join(' · ');

  const fallbackSummary = diagnosis
    ? EntityTypeDefs.getInstance().getDefectDef(diagnosis.entityType ?? diagnosis.entity?.typeName, diagnosis.name)
        ?.description?.summary
    : undefined;
  const summary = StringsUtil.isNotBlank(diagnosisSummary?.summary) ? diagnosisSummary.summary : fallbackSummary;

  return (
    <div className={styles.card} style={{ borderLeftColor: color }} data-testid="causely-issue-card">
      <div className={styles.header}>
        <TextLink className={styles.title} href={RouteUtil.getIssueRoutePath(issue.id)} external inline={false}>
          {IssuesUtil.getTitle(issue)}
        </TextLink>
        <div className={styles.tags}>
          {IssuesUtil.isUrgent(issue) ? (
            <CuiTag className={styles.urgentTag} backgroundColor={color}>
              {urgencyTag}
            </CuiTag>
          ) : (
            <CuiTag>{urgencyTag}</CuiTag>
          )}
          {otherTags.map((tag) => (
            <CuiTag key={tag}>{tag}</CuiTag>
          ))}
        </div>
      </div>
      {meta && <div className={styles.meta}>{meta}</div>}

      {diagnosis && (
        <Button
          className={styles.toggle}
          size="sm"
          variant="secondary"
          fill="text"
          icon={isExpanded ? 'angle-down' : 'angle-right'}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          Diagnosis
        </Button>
      )}

      {diagnosis && isExpanded && (
        <div className={styles.diagnosis}>
          <div>
            <span className={styles.label}>Primary diagnosis: </span>
            <TextLink href={RouteUtil.getDiagnosisRoutePath(diagnosis.id)} external inline>
              {IssuesUtil.getDiagnosisDisplayName(diagnosis)}
            </TextLink>
          </div>
          {isLoading && <LoadingPlaceholder text="Loading diagnosis..." />}
          {!isLoading && StringsUtil.isNotBlank(summary) && <div>{summary}</div>}
          {!isLoading && StringsUtil.isNotBlank(diagnosisSummary?.remediation) && (
            <div>
              <span className={styles.label}>Remediation: </span>
              {diagnosisSummary.remediation}
            </div>
          )}
          {!isLoading && failed && <div className={styles.meta}>Diagnosis details are unavailable.</div>}
        </div>
      )}
    </div>
  );
};
