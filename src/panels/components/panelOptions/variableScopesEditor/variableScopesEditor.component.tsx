import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2, StandardEditorProps } from '@grafana/data';
import { Button, Combobox, IconButton, Input, useStyles2 } from '@grafana/ui';
import { VARIABLE_SCOPE_TYPES, VariableScopeMapping } from 'utils/scope/scopeVariables.util';

const getStyles = (theme: GrafanaTheme2) => ({
  row: css({
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    marginBottom: theme.spacing(1),
  }),
  type: css({
    flex: '1 1 50%',
  }),
  value: css({
    flex: '1 1 50%',
  }),
});

type VariableScopesListProps = {
  value?: VariableScopeMapping[];
  onChange: (value: VariableScopeMapping[]) => void;
};

/** Which dashboard variables narrow a Causely scope. Shared by the panel option editor and the query editor. */
export const VariableScopesList: React.FC<VariableScopesListProps> = ({ value, onChange }) => {
  const styles = useStyles2(getStyles);
  const mappings = value ?? [];

  const update = (index: number, change: Partial<VariableScopeMapping>) => {
    onChange(mappings.map((mapping, i) => (i === index ? { ...mapping, ...change } : mapping)));
  };

  return (
    <div>
      {mappings.map((mapping, index) => (
        <div key={index} className={styles.row}>
          <div className={styles.type}>
            <Combobox
              aria-label="Scope type"
              options={VARIABLE_SCOPE_TYPES}
              value={mapping.typeName}
              onChange={(option) => update(index, { typeName: option.value })}
            />
          </div>
          <Input
            className={styles.value}
            aria-label="Variable"
            placeholder="$namespace"
            value={mapping.value}
            onChange={(event) => update(index, { value: event.currentTarget.value })}
          />
          <IconButton
            name="trash-alt"
            tooltip="Remove"
            onClick={() => onChange(mappings.filter((_, i) => i !== index))}
          />
        </div>
      ))}
      <Button
        size="sm"
        variant="secondary"
        icon="plus"
        onClick={() => onChange([...mappings, { typeName: VARIABLE_SCOPE_TYPES[1].value, value: '' }])}
      >
        Add variable
      </Button>
    </div>
  );
};

/** Panel option editor: which dashboard variables narrow the panel's Causely scope. */
export const VariableScopesEditor: React.FC<StandardEditorProps<VariableScopeMapping[]>> = ({ value, onChange }) => (
  <VariableScopesList value={value} onChange={onChange} />
);
