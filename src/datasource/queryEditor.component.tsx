import React from 'react';
import { Combobox, ComboboxOption, InlineField, InlineFieldRow, Input } from '@grafana/ui';
import { VariableScopesList } from 'panels/components/panelOptions/variableScopesEditor/variableScopesEditor.component';
import { CauselyQueryEditorProps } from './datasource';
import { DEFAULT_QUERY, IssueStateFilter, IssueUrgencyFilter, MAX_LIMIT } from './types';

const STATE_OPTIONS: Array<ComboboxOption<IssueStateFilter>> = [
  { label: 'Active and historical', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Historical', value: 'inactive' },
];

const URGENCY_OPTIONS: Array<ComboboxOption<IssueUrgencyFilter>> = [
  { label: 'All', value: 'all' },
  { label: 'Urgent', value: 'urgent' },
  { label: 'Non-urgent', value: 'nonUrgent' },
];

export const QueryEditor: React.FC<CauselyQueryEditorProps> = ({ query, onChange, onRunQuery }) => {
  const update = (change: Partial<typeof query>) => {
    onChange({ ...query, ...change });
    onRunQuery();
  };

  return (
    <>
      <InlineFieldRow>
        <InlineField label="Issues" labelWidth={14}>
          <Combobox
            width={26}
            options={STATE_OPTIONS}
            value={query.state ?? DEFAULT_QUERY.state}
            onChange={(option) => update({ state: option.value as IssueStateFilter })}
          />
        </InlineField>
        <InlineField label="Urgency" labelWidth={14}>
          <Combobox
            width={16}
            options={URGENCY_OPTIONS}
            value={query.urgency ?? DEFAULT_QUERY.urgency}
            onChange={(option) => update({ urgency: option.value as IssueUrgencyFilter })}
          />
        </InlineField>
        <InlineField label="Limit" labelWidth={10} tooltip={`Most issues returned, up to ${MAX_LIMIT}.`}>
          <Input
            type="number"
            width={10}
            min={1}
            max={MAX_LIMIT}
            value={query.limit ?? DEFAULT_QUERY.limit}
            onChange={(event) => update({ limit: Number(event.currentTarget.value) || DEFAULT_QUERY.limit })}
          />
        </InlineField>
      </InlineFieldRow>
      <InlineField
        label="Scope"
        labelWidth={14}
        grow
        tooltip="Limit to the services in a scope using dashboard variables, such as $namespace. Without a scope, all issues are returned."
      >
        <VariableScopesList value={query.scopes} onChange={(scopes) => update({ scopes })} />
      </InlineField>
    </>
  );
};
