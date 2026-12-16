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
import {
  DATE_INPUT_PLACEHOLDER,
  formatDisplayDate,
  parseDateInput,
} from '../../core/utils/date-format.js';
import { createIcon } from '../../core/utils/uni-icon.js';
import {
  dateCellStyle,
  datePickerContainerStyle,
  datePickerPopupStyle,
  dateTypingInputStyle,
  dateTypingInvalidStyle,
  dateValueContainerStyle,
} from './cell-renderer-css.js';
import { DateRangeEditor } from './date-range-editor.js';
import { datePropertyModelConfig } from './define.js';
import { takePendingDateKey } from './typing.js';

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
        // [custom] give the keyboard back to the table (arrows, Enter, typing)
        this.closest<HTMLElement>('editor-host')?.focus({
          preventScroll: true,
        });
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

  // ---------------------------------------------------------------------
  // [custom] typing a date straight into the cell (table view): the first
  // key comes from the table, Enter saves, Esc cancels; no calendar.
  // ---------------------------------------------------------------------
  typing$ = signal<string | null>(null);

  typingInvalid$ = signal(false);

  private _focusTypingInput(done?: () => void, tries = 20) {
    const input = this.querySelector<HTMLInputElement>(
      'input[data-date-typing]'
    );
    if (!input) {
      // not drawn yet: try again on the next frame
      if (tries > 0 && this.typing$.value != null) {
        requestAnimationFrame(() => this._focusTypingInput(done, tries - 1));
      } else {
        done?.();
      }
      return;
    }
    input.value = this.typing$.value ?? input.value;
    input.focus();
    const end = input.value.length;
    input.setSelectionRange(end, end);
    done?.();
  }

  /** Save the typed date. Returns false when the text isn't a date. */
  private _commitTyping(): boolean {
    const text = (this.typing$.value ?? '').trim();
    if (!text) {
      // empty = clear the date (and its end date)
      if (this.value != null) {
        const { rowId, propertyId } = this.cell;
        this.cell.view.manager.dataSource.cellExtraSet(
          rowId,
          propertyId,
          END_VALUE_KEY,
          undefined
        );
        this.cell.valueSet(null as unknown as number);
      }
      return true;
    }
    const date = parseDateInput(text);
    if (!date) return false;
    const start = date.getTime();
    if (start !== this.value) {
      const { rowId, propertyId } = this.cell;
      const end = this.endValue$.value;
      this.cell.valueSet(start);
      // an end date before the new start date is dropped
      if (end != null && end < start) {
        this.cell.view.manager.dataSource.cellExtraSet(
          rowId,
          propertyId,
          END_VALUE_KEY,
          undefined
        );
      }
    }
    return true;
  }

  private readonly _onTypingKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      // Shift+Enter: save and let the table add a new record below
      if (!e.shiftKey) e.stopPropagation();
      if (!this._commitTyping()) {
        e.stopPropagation();
        this.typingInvalid$.value = true;
        return;
      }
      this.typing$.value = null;
      this.selectCurrentCell(false);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.typing$.value = null;
      this.selectCurrentCell(false);
      return;
    }
    // keep arrows, Backspace, Tab… inside the box
    e.stopPropagation();
  };

  private readonly _onTypingInput = (e: Event) => {
    this.typing$.value = (e.target as HTMLInputElement).value;
    this.typingInvalid$.value = false;
  };

  override afterEnterEditingMode() {
    const key = takePendingDateKey(this.cell.rowId, this.cell.propertyId);
    if (key != null) {
      this.typingInvalid$.value = false;
      this.typing$.value = key;
      // keys typed before the box has focus are added to it, not lost
      const early = (e: KeyboardEvent) => {
        const input = this.querySelector('input[data-date-typing]');
        if (input && document.activeElement === input) return;
        if (this.typing$.value == null) return;
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          e.stopPropagation();
          this.typing$.value += e.key;
        }
      };
      document.addEventListener('keydown', early, true);
      this._focusTypingInput(() =>
        document.removeEventListener('keydown', early, true)
      );
      return;
    }
    this.openDatePicker();
  }

  override beforeExitEditingMode() {
    // clicking away while typing saves a valid date, drops anything else
    if (this.typing$.value != null) {
      this._commitTyping();
      this.typing$.value = null;
      return;
    }
    this.updateValue();
    this._prevPortalAbortController?.abort();
  }

  override render() {
    const typing = this.typing$.value;
    if (typing != null) {
      return html` <div class="${dateCellStyle} date">
        <input
          data-date-typing
          class="${dateTypingInputStyle}${
            this.typingInvalid$.value ? ` ${dateTypingInvalidStyle}` : ''
          }"
          .value=${typing}
          placeholder=${DATE_INPUT_PLACEHOLDER}
          @input=${this._onTypingInput}
          @keydown=${this._onTypingKeyDown}
        />
      </div>`;
    }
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
