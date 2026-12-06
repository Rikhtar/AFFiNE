import { cssVarV2 } from '@toeverything/theme/v2';
import { globalStyle, style } from '@vanilla-extract/css';

export const docIconPickerTrigger = style({
  width: 64,
  height: 64,
  padding: 2,
  selectors: {
    // [custom] lucide / image icons are shown large too
    '&[data-icon-type="emoji"], &[data-icon-type="affine-icon"], &[data-icon-type="lucide"], &[data-icon-type="image"]':
      {
        fontSize: 60,
        lineHeight: 1,
      },
    '&[data-icon-type="emoji"]': {
      // [custom] flag font first so flags aren't shown as letters on Windows
      fontFamily:
        "'Twemoji Country Flags', Inter, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji'",
    },
    '&::after': {
      display: 'none',
    },
  },
});

export const placeholder = style({
  padding: '4px',
});
export const placeholderContent = style({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
});
export const placeholderContentIcon = style({
  color: cssVarV2.icon.secondary,
  fontSize: 16,
});
export const placeholderContentText = style({
  color: cssVarV2.text.secondary,
  fontSize: 12,
});

globalStyle('.doc-icon-container[data-has-icon="false"]', {
  '@media': {
    print: {
      display: 'none',
    },
  },
});
