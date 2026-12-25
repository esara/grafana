import { PanelModel, PanelPlugin } from '@grafana/data';
import { ScopeSelectEditor } from '../panelOptions/scopeSelectEditor/scopeSelectEditor.component';
import { VariableScopesEditor } from '../panelOptions/variableScopesEditor/variableScopesEditor.component';
import { IssuesPanel } from './issuesPanel.component';
import { DEFAULT_MAX_ISSUES, IssuesPanelMode, IssuesPanelOptions, normalizeOptions } from './issuesPanel.types';

export const issuesPanelMigrationHandler = (panel: PanelModel<IssuesPanelOptions>): Partial<IssuesPanelOptions> => {
  return normalizeOptions(panel.options ?? {});
};

export const plugin = new PanelPlugin<IssuesPanelOptions>(IssuesPanel)
  .setMigrationHandler(issuesPanelMigrationHandler)
  .setPanelOptions((builder) => {
    return builder
      .addRadio({
        path: 'panelType',
        name: 'Show',
        settings: {
          options: [
            { label: 'Urgent issues', value: IssuesPanelMode.Urgent },
            { label: 'All active issues', value: IssuesPanelMode.Active },
            { label: 'Overview', value: IssuesPanelMode.Overview },
          ],
        },
        defaultValue: IssuesPanelMode.Urgent,
      })
      .addNumberInput({
        path: 'maxIssues',
        name: 'Max issues',
        description: 'Issues listed per section; the rest are linked in Causely.',
        settings: { min: 1, max: 50, integer: true },
        defaultValue: DEFAULT_MAX_ISSUES,
        showIf: (options) => normalizeOptions(options).panelType !== IssuesPanelMode.Overview,
      })
      .addCustomEditor({
        id: 'apiUserScope',
        path: 'apiUserScope',
        name: 'User Scope',
        editor: ScopeSelectEditor,
      })
      .addCustomEditor({
        id: 'variableScopes',
        path: 'variableScopes',
        name: 'Dashboard variables',
        description:
          'Narrow the scope with dashboard variables, e.g. $namespace. "All" or an empty value adds no filter.',
        editor: VariableScopesEditor,
      });
  });
