// [custom] styles for the "Inside page" filter + label
import { cssVarV2 } from '@toeverything/theme/v2';
import { style } from '@vanilla-extract/css';

export const menu = style({
  width: 320,
  padding: 0,
});
export const searchRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 10px 4px',
});
export const searchIcon = style({
  width: 16,
  height: 16,
  flexShrink: 0,
  color: cssVarV2('icon/secondary'),
});
export const searchInput = style({
  flex: 1,
  minWidth: 0,
  border: 'none',
  outline: 'none',
  background: 'transparent',
  fontSize: 14,
  color: cssVarV2('text/primary'),
});
export const results = style({
  maxHeight: 320,
  overflowY: 'auto',
  padding: 4,
});
export const empty = style({
  padding: '8px 10px',
  fontSize: 13,
  color: cssVarV2('text/secondary'),
});
export const itemTitle = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});
export const homeHint = style({
  marginLeft: 8,
  fontSize: 12,
  color: cssVarV2('text/secondary'),
});
export const valueLabel = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
});
export const valueIcon = style({
  display: 'inline-flex',
  fontSize: 16,
  color: cssVarV2('icon/primary'),
});
export const labelPrefix = style({
  color: cssVarV2('text/secondary'),
});
export const labelMore = style({
  color: cssVarV2('text/secondary'),
});
