import { DataSourcePlugin } from '@grafana/data';
import { CauselyDataSource } from './datasource';
import { ConfigEditor } from './configEditor.component';
import { QueryEditor } from './queryEditor.component';
import { CauselyQuery } from './types';

export const plugin = new DataSourcePlugin<CauselyDataSource, CauselyQuery>(CauselyDataSource)
  .setConfigEditor(ConfigEditor)
  .setQueryEditor(QueryEditor);
