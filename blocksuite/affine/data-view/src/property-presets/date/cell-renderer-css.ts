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
  // horizontal space used by the boxes and the switch row
  '--dv-date-editor-x': '20px',
});

// [custom] text box for typing a date
export const dateInputStyle = css({
  boxSizing: 'border-box',
  // share the row's width instead of growing the popup
  flex: '1 1 0',
  minWidth: 0,
  width: 0,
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

// [custom] start / end boxes row
export const dateRangeInputsStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  padding: '0 var(--dv-date-editor-x, 0px)',
});

export const dateRangeArrowStyle = css({
  flexShrink: 0,
  color: 'var(--affine-text-secondary-color)',
  fontSize: '14px',
});

// [custom] "End date" switch row
export const dateRangeToggleStyle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 var(--dv-date-editor-x, 0px)',
  fontFamily: baseTheme.fontSansFamily,
  fontSize: '14px',
  color: 'var(--affine-text-primary-color)',
  userSelect: 'none',
});

// [custom] the editor element lays out its parts in a column
export const dateRangeEditorStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
});

// [custom] typing a date straight into a table cell
export const dateTypingInputStyle = css({
  width: '100%',
  height: 'var(--data-view-cell-text-line-height)',
  padding: '0',
  margin: '0',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  fontFamily: baseTheme.fontSansFamily,
  fontSize: 'var(--data-view-cell-text-size)',
  lineHeight: 'var(--data-view-cell-text-line-height)',
  color: 'var(--affine-text-primary-color)',
  '::placeholder': {
    color: 'var(--affine-placeholder-color)',
  },
});

export const dateTypingInvalidStyle = css({
  color: 'var(--affine-error-color)',
});
