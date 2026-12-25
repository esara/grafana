import { PanelPlugin } from '@grafana/data';
import { ScopeSelectEditor } from '../panelOptions/scopeSelectEditor/scopeSelectEditor.component';
import { ApiUserScope } from 'api/api.types';
import { ServiceCardsPanel } from './serviceCardsPanel.component';
import { ServiceSelectEditor } from '../panelOptions/scopeSelectEditor/serviceSelectEditor.component';
import { ComboboxOption } from '@grafana/ui';
import { VariableScopeMapping } from 'utils/scope/scopeVariables.util';
import { VariableScopesEditor } from '../panelOptions/variableScopesEditor/variableScopesEditor.component';

export type ServiceCardsPanelOptions = {
  apiUserScope: ApiUserScope;
  variableScopes?: VariableScopeMapping[];
  panelType: PanelType;
  pageSize?: PageSize;
  singleServiceData?: ComboboxOption<string>;
};

export enum PanelType {
  Single = 'single',
  Collection = 'collection',
}

export enum PageSize {
  Two = 2,
  Four = 4,
  Eight = 8,
}

export const plugin = new PanelPlugin<ServiceCardsPanelOptions>(ServiceCardsPanel).setPanelOptions((builder) => {
  return builder
    .addSelect({
      path: 'panelType',
      name: 'Panel Type',
      settings: {
        options: [
          { label: 'Single service', value: PanelType.Single },
          { label: 'Unhealthy services', value: PanelType.Collection },
        ],
      },
      defaultValue: PanelType.Single,
    })
    .addCustomEditor({
      id: 'singleServiceData',
      path: 'singleServiceData',
      name: 'Service',
      description: 'Search to find your service, results maxed to 25',
      editor: ServiceSelectEditor,
      showIf: (options) => options.panelType === PanelType.Single,
    })
    .addCustomEditor({
      id: 'apiUserScope',
      path: 'apiUserScope',
      name: 'User Scope',
      editor: ScopeSelectEditor,
      showIf: (options) => options.panelType === PanelType.Collection,
    })
    .addCustomEditor({
      id: 'variableScopes',
      path: 'variableScopes',
      name: 'Dashboard variables',
      description: 'Narrow the scope with dashboard variables, e.g. $namespace. "All" or an empty value adds no filter.',
      editor: VariableScopesEditor,
      showIf: (options) => options.panelType === PanelType.Collection,
    })
    .addSelect({
      path: 'pageSize',
      name: 'Page Size',
      settings: {
        options: [
          { label: '2', value: PageSize.Two },
          { label: '4', value: PageSize.Four },
          { label: '8', value: PageSize.Eight },
        ],
      },
      defaultValue: PageSize.Four,
      showIf: (options) => options.panelType === PanelType.Collection,
    });
});
