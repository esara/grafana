import React from 'react';
import { ServiceCardEntity } from './serviceCard.types';
import { CUIHeading } from 'sdk/heading/cui-heading.component';
import { CUISection } from 'sdk/section/cuiSection.component';
import { CUISectionDescription } from 'sdk/sectionDescription/cuiSectionDescription.component';
import { CUIText } from 'sdk/text/cui-text.component';
import { RouteUtil } from 'utils/route/route.util';
import { IssuesUtil, SEVERITY_COLORS } from 'utils/issues/issues.util';
import { ServiceIssue, ServiceIssuesUtil } from 'utils/service/serviceIssues.util';
import { EntityTypeDefs } from 'utils/entityTypeDefs/EntityTypeDefs.singleton';
import { ArraysUtil } from 'utils/arrays/arrays.util';
import { CUIRenderWhen } from 'sdk/cuiRenderWhen/coreRenderWhen.component';
import { SloConnectionComponent } from './sloConnection/sloConnection.component';
import { useOpenNewTab } from 'hooks/useOpenNewTab.hook';
import { Divider, TextLink, useStyles2 } from '@grafana/ui';
import { EntityUtil } from 'utils/entity/entity.util';
import { ServiceUtil } from 'utils/service/service.util';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { getTypography } from 'utils/theme/typography.util';

const HEALTHY_COLOR = '#30a46c'; // --cui-color-status-normal

interface ServiceCardProps {
  serviceCardEntity: ServiceCardEntity;
}

const getServiceCardStyles = (theme: GrafanaTheme2) => ({
  card: css({
    cursor: 'pointer',
  }),
  health: css({
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    fontSize: getTypography(theme).sm.fontSize,
  }),
  healthDot: css({
    width: theme.spacing(1),
    height: theme.spacing(1),
    borderRadius: '50%',
    flexShrink: 0,
  }),
  issue: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.25),
    paddingLeft: theme.spacing(1),
    borderLeft: '3px solid',
    marginBottom: theme.spacing(1),
  }),
  issueMeta: css({
    color: theme.colors.text.secondary,
    fontSize: getTypography(theme).sm.fontSize,
  }),
  sloHeading: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    width: '100%',
  }),
  sloLabel: css({
    flex: 1,
  }),
  budgetLabel: css({
    float: 'right',
  }),
});

export const ServiceCardComponent: React.FC<ServiceCardProps> = ({ serviceCardEntity }) => {
  const openNewTab = useOpenNewTab();
  const styles = useStyles2(getServiceCardStyles);

  const serviceIssues = ServiceIssuesUtil.toServiceIssues(serviceCardEntity.relatedIssues);
  const sloConnection = serviceCardEntity.sloConnections;

  const entityTypeDefs = EntityTypeDefs.getInstance();
  const activeSymptoms = serviceCardEntity.symptoms.filter((symptom) => symptom.active);
  const healthState = ServiceIssuesUtil.resolveHealthState({
    serviceIssues,
    activeSignalCount: activeSymptoms.length,
    slos: sloConnection,
  });
  const healthColor =
    healthState.state === 'activeIssue'
      ? SEVERITY_COLORS.Critical
      : healthState.state === 'activeSignals'
        ? SEVERITY_COLORS.Medium
        : HEALTHY_COLOR;

  const renderCUISectionDescription = (value: React.ReactNode, extraClass?: string) => {
    return (
      <CUISectionDescription>
        <CUIText variant="secondary" className={extraClass}>
          {value}
        </CUIText>
      </CUISectionDescription>
    );
  };

  return (
    <div
      className={styles.card}
      onClick={() => {
        openNewTab(RouteUtil.getSingleTopologyRoutePath(serviceCardEntity.id));
      }}
    >
      <CUIHeading>{EntityUtil.simplifyEntityname(serviceCardEntity)}</CUIHeading>
      <CUISectionDescription>
        <CUIText variant="secondary">{ServiceUtil.getNameSpaceAndClusterNameInfo(serviceCardEntity)}</CUIText>
      </CUISectionDescription>
      <Divider />

      <div className={styles.health}>
        <span className={styles.healthDot} style={{ background: healthColor }} />
        <span>{healthState.title}</span>
      </div>
      <Divider />

      <CUISection>
        <CUIHeading>{serviceIssues.length < 2 ? 'Issue' : `Issues (${serviceIssues.length})`}</CUIHeading>
        <CUIRenderWhen condition={ArraysUtil.isEmpty(serviceIssues)}>
          {renderCUISectionDescription('No active issues on this service')}
        </CUIRenderWhen>
        <CUIRenderWhen condition={ArraysUtil.isNotEmpty(serviceIssues)}>
          {serviceIssues.map(({ issue, relation }: ServiceIssue) => (
            <div
              key={issue.id}
              className={styles.issue}
              style={{ borderLeftColor: IssuesUtil.getSeverityColor(issue) }}
            >
              <TextLink
                href={RouteUtil.getIssueRoutePath(issue.id)}
                external
                inline={false}
                onClick={(event) => event.stopPropagation()}
              >
                {IssuesUtil.getTitle(issue)}
              </TextLink>
              <span className={styles.issueMeta}>
                {[
                  IssuesUtil.isUrgent(issue) ? 'Urgent' : 'Non-urgent',
                  ServiceIssuesUtil.getRelationLabel(relation),
                  relation === 'direct' ? '' : IssuesUtil.getEntityLabel(issue),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </div>
          ))}
        </CUIRenderWhen>
      </CUISection>

      <Divider />

      <CUISection>
        <CUIHeading>Signals</CUIHeading>
        <CUIRenderWhen condition={ArraysUtil.isEmpty(activeSymptoms)}>
          {renderCUISectionDescription('No active signals on this service')}
        </CUIRenderWhen>
        <CUIRenderWhen condition={ArraysUtil.isNotEmpty(activeSymptoms)}>
          {serviceCardEntity.symptoms
            .filter((symptom) => symptom.active)
            .map((symptom) => (
              <div key={symptom.id}>
                {renderCUISectionDescription(
                  entityTypeDefs.getSymptomDef(serviceCardEntity.typeName, symptom.name).displayName
                )}
              </div>
            ))}
        </CUIRenderWhen>
      </CUISection>

      <Divider />

      <CUISection>
        <CUIHeading className={styles.sloHeading}>
          <span className={styles.sloLabel}>SLO</span>
          <span className={styles.budgetLabel}>Budget</span>
        </CUIHeading>
        <CUIRenderWhen condition={ArraysUtil.isEmpty(sloConnection)}>
          {renderCUISectionDescription('No traffic observed for this service')}
        </CUIRenderWhen>
        <CUIRenderWhen condition={ArraysUtil.isNotEmpty(sloConnection)}>
          {sloConnection?.map((slo) => (
            <div key={slo.id}>{renderCUISectionDescription(<SloConnectionComponent slo={slo} />)}</div>
          ))}
        </CUIRenderWhen>
      </CUISection>
    </div>
  );
};
