// [custom] styles for the "Upload" icon tab
import { cssVarV2 } from '@toeverything/theme/v2';
import { style } from '@vanilla-extract/css';

export const root = style({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  padding: '16px 12px 12px',
  overflowY: 'auto',
});

export const dropZone = style({
  minHeight: 120,
  border: `1px dashed ${cssVarV2.layer.insideBorder.border}`,
  borderRadius: 8,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  textAlign: 'center',
  fontSize: 14,
  color: cssVarV2.text.primary,
  ':hover': {
    backgroundColor: cssVarV2.layer.background.hoverOverlay,
  },
});

export const hint = style({
  lineHeight: '22px',
});

export const previews = style({
  display: 'flex',
  alignItems: 'flex-end',
  gap: 16,
  lineHeight: 0,
});

export const row = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
});

export const rowEnd = style({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

export const label = style({
  fontSize: 14,
  color: cssVarV2.text.primary,
});

export const error = style({
  fontSize: 12,
  color: cssVarV2.status.error,
});

export const actions = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 8,
  marginTop: 'auto',
});
