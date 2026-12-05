import { css } from '@emotion/css';
import { baseTheme } from '@toeverything/theme';

export const dateCellStyle = css({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  padding: '0',
  border: 'none',
  fontFamily: baseTheme.fontSansFamily,
  color: 'var(--affine-text-primary-color)',
  fontWeight: '400',
  backgroundColor: 'transparent',
  fontSize: 'var(--data-view-cell-text-size)',
  lineHeight: 'var(--data-view-cell-text-line-height)',
  height: 'var(--data-view-cell-text-line-height)',
});

export const dateValueContainerStyle = css({
  padding: '12px',
  backgroundColor: 'var(--layer-background-primary)',
  borderRadius: '12px',
  color: 'var(--text-secondary)',
  fontSize: '17px',
  lineHeight: '22px',
  height: '30px',
});

export const datePickerContainerStyle = css({
  padding: '12px',
  backgroundColor: 'var(--layer-background-primary)',
  borderRadius: '12px',
});

// [custom] wrapper for the desktop date popup (input + calendar)
export const datePickerPopupStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  paddingTop: '12px',
  background: 'var(--affine-background-overlay-panel-color)',
  borderRadius: '12px',
  boxShadow: 'var(--affine-menu-shadow)',
  '& > input': {
    margin: '0 20px',
    width: 'calc(100% - 40px)',
  },
});

// [custom] text box for typing a date
export const dateInputStyle = css({
  boxSizing: 'border-box',
  width: '100%',
  marginBottom: '8px',
  height: '30px',
  padding: '0 8px',
  border: '1px solid var(--affine-border-color)',
  borderRadius: '6px',
  outline: 'none',
  fontFamily: baseTheme.fontSansFamily,
  fontSize: '14px',
  color: 'var(--affine-text-primary-color)',
  backgroundColor: 'var(--affine-background-primary-color)',
  '&:focus': {
    borderColor: 'var(--affine-primary-color)',
  },
});

export const dateInputInvalidStyle = css({
  borderColor: 'var(--affine-error-color) !important',
});
