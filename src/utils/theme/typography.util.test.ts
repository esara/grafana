import { GrafanaTheme2 } from '@grafana/data';
import { getTypography } from './typography.util';

const variant = (fontSize: string) => ({ fontSize }) as any;

describe('getTypography', () => {
  it('falls back to the legacy variants on a Grafana version that has no new names', () => {
    const legacyTheme = {
      typography: { h2: variant('h2'), h4: variant('h4'), body: variant('body'), bodySmall: variant('bodySmall') },
    } as unknown as GrafanaTheme2;

    const typography = getTypography(legacyTheme);

    expect(typography.xl.fontSize).toBe('h2');
    expect(typography.md.fontSize).toBe('h4');
    expect(typography.base.fontSize).toBe('body');
    expect(typography.sm.fontSize).toBe('bodySmall');
  });

  it('prefers the new variants when Grafana has them', () => {
    const currentTheme = {
      typography: {
        xl: variant('xl'),
        md: variant('md'),
        base: variant('base'),
        sm: variant('sm'),
        h2: variant('h2'),
        h4: variant('h4'),
        body: variant('body'),
        bodySmall: variant('bodySmall'),
      },
    } as unknown as GrafanaTheme2;

    const typography = getTypography(currentTheme);

    expect(typography.xl.fontSize).toBe('xl');
    expect(typography.md.fontSize).toBe('md');
    expect(typography.base.fontSize).toBe('base');
    expect(typography.sm.fontSize).toBe('sm');
  });
});
