import React from 'react';
import { AppRootProps } from '@grafana/data';
import { PluginPage } from '@grafana/runtime';
import { LinkButton } from '@grafana/ui';
import { CuiRenderWhenAuthenticated } from 'sdk/renderWhenAuthenticated/cuiRenderWhenAuthenticated.component';
import { IssuesPanelContent } from 'panels/components/causely-issues-panel/issuesPanel.component';
import { IssuesPanelMode } from 'panels/components/causely-issues-panel/issuesPanel.types';
import { IssuesTab, RouteUtil } from 'utils/route/route.util';
import { PluginPropsContext } from '../../utils/utils.plugin';

const PAGE_MAX_ISSUES = 20;

/** The app's page: the active issues across the whole environment, with a link to the full list in Causely. */
function IssuesPage() {
  return (
    <PluginPage
      subTitle="Active issues across your environment. Add the Issues panel to a dashboard to narrow them to a scope."
      actions={
        <LinkButton
          href={RouteUtil.getIssuesRoutePath({ tab: IssuesTab.Active })}
          target="_blank"
          rel="noreferrer"
          icon="external-link-alt"
          variant="secondary"
        >
          Open in Causely
        </LinkButton>
      }
    >
      <IssuesPanelContent
        options={{
          panelType: IssuesPanelMode.Active,
          maxIssues: PAGE_MAX_ISSUES,
          apiUserScope: undefined,
        }}
      />
    </PluginPage>
  );
}

function App(props: AppRootProps) {
  return (
    <PluginPropsContext.Provider value={props}>
      <CuiRenderWhenAuthenticated>
        <IssuesPage />
      </CuiRenderWhenAuthenticated>
    </PluginPropsContext.Provider>
  );
}

export default App;
