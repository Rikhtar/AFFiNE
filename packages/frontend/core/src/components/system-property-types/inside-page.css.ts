// [custom] styles for the "In Home page" label
import { cssVarV2 } from '@toeverything/theme/v2';
import { style } from '@vanilla-extract/css';

export const labelPrefix = style({
  color: cssVarV2('text/secondary'),
});
