import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { TextLink, useStyles2 } from '@grafana/ui';
import { CuiLoadingErrorWrapper } from 'sdk/loadingErrorWrapper/cuiLoadingErrorWrapper.component';
import { IssueSeverityFilter, RouteUtil } from 'utils/route/route.util';
import { SEVERITY_COLORS } from 'utils/issues/issues.util';
import { useServiceHealthApi } from './useServiceHealthApi';
import { EntityHealthCard, EntityHealthCardData } from './entityHealthCard.component';

const getStyles = (theme: GrafanaTheme2) => ({
  root: css({
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'auto',
  }),
  issues: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing(2),
    padding: theme.spacing(1, 2),
  }),
  issueCount: css({
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(0.5),
  }),
  dot: css({
    width: theme.spacing(1),
    height: theme.spacing(1),
    borderRadius: '50%',
  }),
  cards: css({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignItems: 'stretch',
  }),
});

export const ServiceHealthSummaryContent: React.FC = () => {
  const { isLoading, data, issueCounts, error } = useServiceHealthApi();
  const styles = useStyles2(getStyles);

  return (
    <CuiLoadingErrorWrapper isLoading={isLoading} error={error}>
      <div className={styles.root}>
        {issueCounts && (
          <div className={styles.issues}>
            <span>Active issues</span>
            <TextLink
              className={styles.issueCount}
              href={RouteUtil.getIssuesRoutePath({ severity: IssueSeverityFilter.Urgent })}
              external
              inline={false}
            >
              <span className={styles.dot} style={{ background: SEVERITY_COLORS.Critical }} />
              {issueCounts.activeUrgentCount} urgent
            </TextLink>
            <TextLink
              className={styles.issueCount}
              href={RouteUtil.getIssuesRoutePath({ severity: IssueSeverityFilter.NonUrgent })}
              external
              inline={false}
            >
              <span className={styles.dot} style={{ background: SEVERITY_COLORS.Medium }} />
              {issueCounts.activeNonUrgentCount} non-urgent
            </TextLink>
          </div>
        )}
        <div className={styles.cards}>
          {data.map((entityHealthCardData: EntityHealthCardData) => {
            return (
              <div key={entityHealthCardData.severity}>
                <EntityHealthCard data={entityHealthCardData} label="Services" />
              </div>
            );
          })}
        </div>
      </div>
    </CuiLoadingErrorWrapper>
  );
};
