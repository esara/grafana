import React, { FC, ReactElement } from 'react';
import { getTypography } from 'utils/theme/typography.util';
import { Card, useStyles2 } from '@grafana/ui';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { RouteUtil } from 'utils/route/route.util';
import { useOpenNewTab } from 'hooks/useOpenNewTab.hook';

export type EntityHealthCardData = {
  title: string;
  percentage: string;
  severity: string;
  count: number;
  total: number;
};

type EntityHealthCardProps = {
  data: EntityHealthCardData;
  label: string;
};

function severityColor(theme: GrafanaTheme2, severity: string): string {
  const s = severity.toLowerCase();
  if (s === 'critical') {
    return theme.colors.error.main;
  }
  if (s === 'major') {
    return theme.colors.warning.shade;
  }
  if (s === 'minor' || s === 'warning') {
    return theme.colors.warning.main;
  }
  if (s === 'normal') {
    return theme.colors.success.main;
  }
  return theme.colors.text.primary;
}

const getEntityHealthCardStyles = (theme: GrafanaTheme2, severity: string) => ({
  root: css({}),
  content: css({
    margin: theme.spacing(1, 0),
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(0.5),
  }),
  count: css({
    margin: theme.spacing(1, 0),
    fontSize: getTypography(theme).md.fontSize,
    color: severityColor(theme, severity),
  }),
  percentage: css({
    fontSize: getTypography(theme).sm.fontSize,
    color: theme.colors.text.secondary,
  }),
  total: css({}),
});

export const EntityHealthCard: FC<EntityHealthCardProps> = (props: EntityHealthCardProps): ReactElement => {
  const { data, label } = props;
  const { severity, count, total, percentage, title } = data;

  const openNewTab = useOpenNewTab();
  const styles = useStyles2(getEntityHealthCardStyles, severity);

  // Unhealthy services are explained by issues, so those cards open the active issues; healthy ones open the services.
  const handleOnClick = () => {
    openNewTab(severity.toLowerCase() === 'normal' ? RouteUtil.getServicesRoute() : RouteUtil.getIssuesRoutePath());
  };

  return (
    <div className={styles.root}>
      <Card id="causely-entity-health-card" onClick={handleOnClick}>
        <Card.Heading>{title}</Card.Heading>
        <Card.Description>
          <p className={styles.content}>
            <span className={styles.count}>{count}</span>
            <span className={styles.percentage}>({percentage})</span>
            <span className={styles.total}>{`out of ${total} ${label.toLowerCase()}.`}</span>
          </p>
        </Card.Description>
      </Card>
    </div>
  );
};
