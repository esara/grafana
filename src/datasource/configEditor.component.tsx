import React from 'react';
import { DataSourcePluginOptionsEditorProps } from '@grafana/data';
import { TextLink } from '@grafana/ui';
import { AppPluginId } from '../constants';

/** The data source has no settings of its own: it reads issues through the Causely app's credentials. */
export const ConfigEditor: React.FC<DataSourcePluginOptionsEditorProps> = () => (
  <p>
    This data source uses the connection of the Causely app. Set the credentials once on the{' '}
    <TextLink href={`/plugins/${AppPluginId}`}>Causely app configuration page</TextLink>, then select Save &amp; test to
    check the connection.
  </p>
);
