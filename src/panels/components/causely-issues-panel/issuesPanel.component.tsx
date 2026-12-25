import React from 'react';
import { getTypography } from 'utils/theme/typography.util';
import { css } from '@emotion/css';
import { GrafanaTheme2, PanelProps } from '@grafana/data';
import { TextLink, useStyles2 } from '@grafana/ui';
import { CuiRenderWhenAuthenticated } from 'sdk/renderWhenAuthenticated/cuiRenderWhenAuthenticated.component';
import { CuiLoadingErrorWrapper } from 'sdk/loadingErrorWrapper/cuiLoadingErrorWrapper.component';
import { ApiScope } from 'api/api.types';
import { useScopedOptions } from 'hooks/useScopedOptions.hook';
import { IssueSeverityFilter, RouteUtil } from 'utils/route/route.util';
import { SEVERITY_COLORS } from 'utils/issues/issues.util';
import { IssuesPanelMode, IssuesPanelOptions, normalizeOptions } from './issuesPanel.types';
import { IssueList, useIssuesPanelApi } from './useIssuesPanelApi.hook';
import { IssueCard } from './issueCard/issueCard.component';

const getStyles = (theme: GrafanaTheme2) => ({
  root: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2),
    height: '100%',
    overflow: 'auto',
  }),
  section: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1),
  }),
  sectionHeader: css({
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: theme.spacing(1),
    fontWeight: theme.typography.fontWeightMedium,
  }),
  empty: css({
    color: theme.colors.text.secondary,
  }),
  stats: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(2),
  }),
  stat: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.5),
    flex: '1 1 10rem',
    padding: theme.spacing(1.5),
    background: theme.colors.background.secondary,
    borderRadius: theme.shape.radius.default,
    borderTop: '3px solid',
  }),
  statValue: css({
    fontSize: getTypography(theme).xl.fontSize,
    fontWeight: theme.typography.fontWeightMedium,
  }),
  allClear: css({
    color: theme.colors.text.secondary,
    padding: theme.spacing(1, 0),
  }),
});

type SectionProps = {
  title: string;
  list: IssueList;
  emptyText: string;
  viewAllUrl: string;
};

const IssueSection = ({ title, list, emptyText, viewAllUrl }: SectionProps) => {
  const styles = useStyles2(getStyles);
  const remaining = Math.max(list.totalCount - list.issues.length, 0);

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span>
          {title} ({list.totalCount})
        </span>
        <TextLink href={viewAllUrl} external inline={false}>
          {remaining > 0 ? `View ${remaining} more in Causely` : 'Open in Causely'}
        </TextLink>
      </div>
      {list.issues.length === 0 && <div className={styles.empty}>{emptyText}</div>}
      {list.issues.map((issue) => (
        <IssueCard key={issue.id} issue={issue} />
      ))}
    </div>
  );
};

export const IssuesPanelContent = ({ options }: { options: IssuesPanelOptions }) => {
  const styles = useStyles2(getStyles);
  const { panelType, apiUserScope, maxIssues } = options;
  const { data, isLoading, error } = useIssuesPanelApi(panelType, apiUserScope, maxIssues);
  const scopes: ApiScope[] = apiUserScope?.scopes ?? [];

  const urgentUrl = RouteUtil.getIssuesRoutePath({ severity: IssueSeverityFilter.Urgent, scopes });
  const nonUrgentUrl = RouteUtil.getIssuesRoutePath({ severity: IssueSeverityFilter.NonUrgent, scopes });

  return (
    <CuiLoadingErrorWrapper isLoading={isLoading} error={error}>
      {data && (
        <div className={styles.root}>
          {panelType === IssuesPanelMode.Overview && (
            <>
              <div className={styles.stats}>
                <a
                  className={styles.stat}
                  style={{ borderTopColor: SEVERITY_COLORS.Critical }}
                  href={urgentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Urgent issues</span>
                  <span className={styles.statValue}>{data.counts.activeUrgentCount}</span>
                </a>
                <a
                  className={styles.stat}
                  style={{ borderTopColor: SEVERITY_COLORS.Medium }}
                  href={nonUrgentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Non-urgent issues</span>
                  <span className={styles.statValue}>{data.counts.activeNonUrgentCount}</span>
                </a>
              </div>
              {data.urgent.issues.length > 0 ? (
                <IssueCard issue={data.urgent.issues[0]} />
              ) : (
                <div className={styles.allClear}>
                  No urgent issues. Causely is monitoring your services and will show issues here as they appear.
                </div>
              )}
            </>
          )}

          {panelType !== IssuesPanelMode.Overview && (
            <IssueSection
              title="Urgent issues"
              list={data.urgent}
              viewAllUrl={urgentUrl}
              emptyText="No urgent issues. Causely is monitoring your services and will show issues here as they appear."
            />
          )}

          {panelType === IssuesPanelMode.Active && (
            <IssueSection
              title="Non-urgent issues"
              list={data.nonUrgent}
              viewAllUrl={nonUrgentUrl}
              emptyText="No non-urgent issues."
            />
          )}
        </div>
      )}
    </CuiLoadingErrorWrapper>
  );
};

export const IssuesPanel: React.FC<PanelProps<IssuesPanelOptions>> = ({ options, replaceVariables }) => {
  const scopedOptions = useScopedOptions(normalizeOptions(options), replaceVariables);

  return (
    <CuiRenderWhenAuthenticated>
      <IssuesPanelContent options={scopedOptions} />
    </CuiRenderWhenAuthenticated>
  );
};
