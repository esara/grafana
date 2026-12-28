import { ApiUserScope } from 'api/api.types';
import { VariableScopeMapping } from 'utils/scope/scopeVariables.util';

export enum IssuesPanelMode {
  Urgent = 'urgent',
  Active = 'active',
  Overview = 'overview',
}

export type IssuesPanelOptions = {
  apiUserScope: ApiUserScope;
  variableScopes?: VariableScopeMapping[];
  panelType: IssuesPanelMode;
  maxIssues: number;
};

export const DEFAULT_MAX_ISSUES = 5;

// Options saved by the old "Root Cause" panel (same panel id), mapped to the issue-first modes.
const LEGACY_PANEL_TYPES: Record<string, IssuesPanelMode> = {
  urgentRcs: IssuesPanelMode.Urgent,
  headlines: IssuesPanelMode.Overview,
};

export const normalizeOptions = (options: Partial<IssuesPanelOptions> & { panelType?: string }): IssuesPanelOptions => {
  const panelType = LEGACY_PANEL_TYPES[options?.panelType] ?? options?.panelType;
  const isKnownMode = Object.values(IssuesPanelMode).includes(panelType as IssuesPanelMode);

  return {
    ...options,
    apiUserScope: options?.apiUserScope,
    panelType: isKnownMode ? (panelType as IssuesPanelMode) : IssuesPanelMode.Urgent,
    maxIssues: options?.maxIssues > 0 ? options.maxIssues : DEFAULT_MAX_ISSUES,
  };
};
