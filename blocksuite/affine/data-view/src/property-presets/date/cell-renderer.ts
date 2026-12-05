import {
  popMenu,
  popupTargetFromElement,
} from '@blocksuite/affine-components/context-menu';
import { createLitPortal } from '@blocksuite/affine-components/portal';
import { IS_MOBILE } from '@blocksuite/global/env';
import { flip, offset, shift } from '@floating-ui/dom';
import { computed, signal } from '@preact/signals-core';
import { html } from 'lit';

import { BaseCellRenderer } from '../../core/property/index.js';
import { createFromBaseCellRenderer } from '../../core/property/renderer.js';
import { formatDisplayDate } from '../../core/utils/date-format.js';
import { createIcon } from '../../core/utils/uni-icon.js';
import {
  dateCellStyle,
  datePickerContainerStyle,
  datePickerPopupStyle,
  dateValueContainerStyle,
} from './cell-renderer-css.js';
import { DateRangeEditor } from './date-range-editor.js';
import { datePropertyModelConfig } from './define.js';

/** [custom] key of the end date stored next to a date cell's value */
export const END_VALUE_KEY = 'endValue';

export class DateCell extends BaseCellRenderer<number, number> {
  private _prevPortalAbortController: AbortController | null = null;

  /** [custom] end date of a date range, stored next to the cell value */
  endValue$ = computed(() => {
    const end = this.cell.view.manager.dataSource.cellExtraGet(
      this.cell.rowId,
      this.cell.propertyId,
      END_VALUE_KEY
    );
    return typeof end === 'number' ? end : undefined;
  });

  tempValue$ = signal<Date | undefined>();

  /** [custom] end date while the popup is open (undefined = no end date) */
  tempEnd$ = signal<Date | undefined>();

  private editing = false;

  private createEditor(close: () => void, mobile: boolean) {
    const editor = new DateRangeEditor();
    editor.mobile = mobile;
    editor.initial = {
      start: this.tempValue$.value,
      end: this.tempEnd$.value,
      endEnabled: !!this.tempEnd$.value,
    };
    editor.onValueChange = value => {
      this.tempValue$.value = value.start;
      this.tempEnd$.value = value.endEnabled ? value.end : undefined;
    };
    editor.onClose = close;
    return editor;
  }

  private readonly openDatePicker = () => {
    if (
      this._prevPortalAbortController &&
      !this._prevPortalAbortController.signal.aborted
    )
      return;

    this.tempValue$.value = this.value ? new Date(this.value) : undefined;
    const end = this.endValue$.value;
    this.tempEnd$.value = this.value && end ? new Date(end) : undefined;
    this.editing = true;

    this._prevPortalAbortController?.abort();
    const abortController = new AbortController();
    abortController.signal.addEventListener(
      'abort',
      () => {
        this.selectCurrentCell(false);
      },
      { once: true }
    );
    this._prevPortalAbortController = abortController;
    const close = () => abortController.abort();
    if (IS_MOBILE) {
      popMenu(popupTargetFromElement(this), {
        options: {
          title: {
            text: this.property.name$.value,
          },
          onClose: close,
          items: [
            () =>
              html` <div class="${dateValueContainerStyle}">
                ${this.formattedTempValue$.value}
              </div>`,
            () =>
              html` <div class="${datePickerContainerStyle}">
                ${this.createEditor(close, true)}
              </div>`,
          ],
        },
      });
    } else {
      const { portal } = createLitPortal({
        abortController,
        closeOnClickAway: true,
        // [custom] no shadow DOM, so the inputs' styles and focus work
        shadowDom: false,
        computePosition: {
          referenceElement: this,
          placement: 'bottom',
          // [custom] re-position once the content has drawn / resized, and
          // keep the popup on screen
          middleware: [offset(10), flip(), shift({ padding: 8 })],
          autoUpdate: true,
        },
        template: () =>
          html`<div class="${datePickerPopupStyle}">
            ${this.createEditor(close, false)}
          </div>`,
      });
      // TODO: use z-index from variable,
      //       for now the slide-layout-modal's z-index is `1001`
      //       the z-index of popover should be higher than it
      // root.style.zIndex = 'var(--affine-z-index-popover)';
      portal.style.zIndex = '1002';
    }
  };

  private readonly updateValue = () => {
    if (!this.editing) return;
    this.editing = false;
    const newStart = this.tempValue$.value?.getTime();
    const newEnd =
      newStart != null ? this.tempEnd$.value?.getTime() : undefined;
    const oldStart = this.value ?? undefined;
    const oldEnd = oldStart != null ? this.endValue$.value : undefined;
    this.tempValue$.value = undefined;
    this.tempEnd$.value = undefined;

    const startChanged = newStart !== oldStart;
    const endChanged = newEnd !== oldEnd;
    if (!startChanged && !endChanged) return;

    const { rowId, propertyId } = this.cell;
    const dataSource = this.cell.view.manager.dataSource;
    requestAnimationFrame(() => {
      // start date first: this creates the cell if it was empty
      if (startChanged) this.cell.valueSet(newStart);
      if (newStart != null && (endChanged || startChanged)) {
        dataSource.cellExtraSet(rowId, propertyId, END_VALUE_KEY, newEnd);
      }
    });
  };

  format(value?: Date) {
    // [custom] display format is defined in core/utils/date-format.ts
    return value ? formatDisplayDate(value) : '';
  }

  /** [custom] "01.01.2026 → 01.01.2027", or just the start date */
  formatRange(start?: Date, end?: Date) {
    if (!start) return '';
    return end
      ? `${this.format(start)} → ${this.format(end)}`
      : this.format(start);
  }

  formattedTempValue$ = computed(() => {
    return this.formatRange(this.tempValue$.value, this.tempEnd$.value);
  });

  formattedValue$ = computed(() => {
    if (this.tempValue$.value) return this.formattedTempValue$.value;
    const end = this.endValue$.value;
    return this.formatRange(
      this.value ? new Date(this.value) : undefined,
      end ? new Date(end) : undefined
    );
  });

  override afterEnterEditingMode() {
    this.openDatePicker();
  }

  override beforeExitEditingMode() {
    this.updateValue();
    this._prevPortalAbortController?.abort();
  }

  override render() {
    return html` <div class="${dateCellStyle} date">
      ${this.formattedValue$.value}
    </div>`;
  }
}

export const datePropertyConfig = datePropertyModelConfig.createPropertyMeta({
  icon: createIcon('DateTimeIcon'),
  cellRenderer: {
    view: createFromBaseCellRenderer(DateCell),
  },
});
