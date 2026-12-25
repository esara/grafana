import { GrafanaTheme2, ThemeTypographyVariant } from '@grafana/data';

/**
 * Typography variants that work on every Grafana version the plugin supports.
 *
 * The theme comes from the running Grafana, not from the @grafana/data this plugin is built against.
 * Newer Grafana renames the variants (h2 -> xl, h4 -> md, body -> base, bodySmall -> sm) and marks the old
 * names deprecated, but older supported versions only have the old names, so `theme.typography.md` is
 * undefined there. Use the new name when it exists and fall back to the legacy one.
 */
/* eslint-disable @typescript-eslint/no-deprecated */
export const getTypography = (theme: GrafanaTheme2): Record<'xl' | 'md' | 'base' | 'sm', ThemeTypographyVariant> => {
  const typography = theme.typography;
  return {
    xl: typography.xl ?? typography.h2,
    md: typography.md ?? typography.h4,
    base: typography.base ?? typography.body,
    sm: typography.sm ?? typography.bodySmall,
  };
};
/* eslint-enable @typescript-eslint/no-deprecated */
