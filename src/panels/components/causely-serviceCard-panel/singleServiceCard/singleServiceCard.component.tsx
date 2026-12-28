import React from 'react';
import { useSingleServiceCardApi } from './useSingleServiceCardApi';
import { ServiceCardsPanelOptions } from '../module';
import { ServiceCardComponent } from 'panels/serviceCard/serviceCard.component';
import { CuiLoadingErrorWrapper } from 'sdk/loadingErrorWrapper/cuiLoadingErrorWrapper.component';
import { css } from '@emotion/css';
import { useStyles2 } from '@grafana/ui';
import { GrafanaTheme2 } from '@grafana/data';

export type SingleServiceCardComponentProps = {
  panelOptions: ServiceCardsPanelOptions;
};

const getSingleServiceStyles = (theme: GrafanaTheme2) => ({
  wrapper: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2),
    padding: theme.spacing(2),
    height: '100%',
    overflow: 'auto',
  }),
  notFound: css({
    color: theme.colors.text.secondary,
    textAlign: 'center',
    padding: theme.spacing(4),
  }),
  card: css({
    cursor: 'pointer',
    transition: theme.transitions.create(['transform'], {
      duration: theme.transitions.duration.short,
    }),
    backgroundColor: `${theme.colors.background.secondary} !important`,
    flex: '1 1 10rem',
    minWidth: '25rem',
    maxWidth: '25rem',
    margin: theme.spacing(1),
    minHeight: '23rem',
    padding: theme.spacing(2),
    '&:hover': {
      transform: 'scale(1.02)',
    },
  }),
});

export const SingleServiceCardComponent: React.FC<SingleServiceCardComponentProps> = ({ panelOptions }) => {
  const { isLoading, data, error } = useSingleServiceCardApi(panelOptions.singleServiceData);
  const styles = useStyles2(getSingleServiceStyles);

  return (
    <CuiLoadingErrorWrapper isLoading={isLoading} error={error}>
      <div className={styles.wrapper}>
        {data ? (
          <div className={styles.card}>
            <ServiceCardComponent serviceCardEntity={data} />
          </div>
        ) : (
          !isLoading &&
          !error && (
            <div className={styles.notFound}>
              The selected service could not be found in Causely. It may have been removed; choose another service in
              the panel options.
            </div>
          )
        )}
      </div>
    </CuiLoadingErrorWrapper>
  );
};
