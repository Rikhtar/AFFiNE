import {
  popMenu,
  popupTargetFromElement,
} from '@blocksuite/affine-components/context-menu';
import { DatePicker } from '@blocksuite/affine-components/date-picker';
import { createLitPortal } from '@blocksuite/affine-components/portal';
import { IS_MOBILE } from '@blocksuite/global/env';
import { flip, offset } from '@floating-ui/dom';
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
  dateInputInvalidStyle,
  dateInputStyle,
  datePickerContainerStyle,
  datePickerPopupStyle,
  dateValueContainerStyle,
} from './cell-renderer-css.js';
import { datePropertyModelConfig } from './define.js';

export class DateCell extends BaseCellRenderer<number, number> {
  private _prevPortalAbortController: AbortController | null = null;

  private readonly openDatePicker = () => {
    if (
      this._prevPortalAbortController &&
      !this._prevPortalAbortController.signal.aborted
    )
      return;

    this.tempValue$.value = this.value ? new Date(this.value) : undefined;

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
    if (IS_MOBILE) {
      popMenu(popupTargetFromElement(this), {
        options: {
          title: {
            text: this.property.name$.value,
          },
          onClose: () => {
            abortController.abort();
          },
          items: [
            () =>
              html` <div class="${dateValueContainerStyle}">
                ${this.formattedTempValue$.value}
              </div>`,
            () => {
              const datePicker = new DatePicker();
              datePicker.padding = 0;
              datePicker.value = this.tempValue$.value?.getTime() ?? Date.now();
              datePicker.onChange = (date: Date) => {
                this.tempValue$.value = date;
              };
              datePicker.onClear = () => {
                this.tempValue$.value = undefined;
              };
              datePicker.onEscape = () => {
                abortController.abort();
              };
              requestAnimationFrame(() => datePicker.focusDateCell());
              return html` <div class="${datePickerContainerStyle}">
                ${this.renderDateInput(datePicker, () =>
                  abortController.abort()
                )}
                ${datePicker}
              </div>`;
            },
          ],
        },
      });
    } else {
      const { portal } = createLitPortal({
        abortController,
        closeOnClickAway: true,
        // [custom] no shadow DOM, so the input's styles and focus work
        shadowDom: false,
        computePosition: {
          referenceElement: this,
          placement: 'bottom',
          middleware: [offset(10), flip()],
        },
        template: () => {
          const datePicker = new DatePicker();
          datePicker.value = this.tempValue$.value?.getTime() ?? Date.now();
          // [custom] the wrapper below draws the popup background instead
          datePicker.popup = false;
          datePicker.onClear = () => {
            this.tempValue$.value = undefined;
          };
          datePicker.onChange = (date: Date) => {
            this.tempValue$.value = date;
          };
          datePicker.onEscape = () => {
            abortController.abort();
          };
          // [custom] focus the text input so the date can be typed right away
          requestAnimationFrame(() => {
            const input = portal.querySelector('input');
            input?.focus();
            input?.select();
          });
          return html`<div class="${datePickerPopupStyle}">
            ${this.renderDateInput(datePicker, () => abortController.abort())}
            ${datePicker}
          </div>`;
        },
      });
      // TODO: use z-index from variable,
      //       for now the slide-layout-modal's z-index is `1001`
      //       the z-index of popover should be higher than it
      // root.style.zIndex = 'var(--affine-z-index-popover)';
      portal.style.zIndex = '1002';
    }
  };

  private readonly updateValue = () => {
    const tempValue = this.tempValue$.value;
    const currentValue = this.value;

    if (
      (!tempValue && !currentValue) ||
      (tempValue && currentValue && tempValue.getTime() === currentValue)
    ) {
      return;
    }

    const time = tempValue?.getTime();
    this.valueSetNextTick(time);
    this.tempValue$.value = undefined;
  };

  tempValue$ = signal<Date | undefined>();

  format(value?: Date) {
    // [custom] display format is defined in core/utils/date-format.ts
    return value ? formatDisplayDate(value) : '';
  }

  /**
   * [custom] Text box above the calendar to type a date (DD.MM.YYYY).
   * - typing a valid date moves the calendar to it
   * - Enter saves and closes; an empty box clears the date
   * - Escape closes
   */
  private renderDateInput(datePicker: DatePicker, close: () => void) {
    const initial = this.tempValue$.value
      ? formatDisplayDate(this.tempValue$.value)
      : '';
    const onInput = (e: Event) => {
      const input = e.target as HTMLInputElement;
      const text = input.value;
      const date = parseDateInput(text);
      input.classList.toggle(dateInputInvalidStyle, !!text.trim() && !date);
      if (date) {
        this.tempValue$.value = date;
        datePicker.value = date.getTime();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      // keep keys away from the table's own shortcuts
      e.stopPropagation();
      if (e.isComposing) return;
      const input = e.target as HTMLInputElement;
      if (e.key === 'Enter') {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) {
          this.tempValue$.value = undefined;
          close();
          return;
        }
        const date = parseDateInput(text);
        if (!date) {
          input.classList.add(dateInputInvalidStyle);
          return;
        }
        this.tempValue$.value = date;
        close();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    // when a day is clicked in the calendar, show it in the text box too
    const prevOnChange = datePicker.onChange;
    datePicker.onChange = (date: Date) => {
      prevOnChange?.(date);
      const input = datePicker.parentElement?.querySelector('input');
      if (input) {
        input.value = formatDisplayDate(date);
        input.classList.remove(dateInputInvalidStyle);
      }
    };
    const prevOnClear = datePicker.onClear;
    datePicker.onClear = () => {
      prevOnClear?.();
      const input = datePicker.parentElement?.querySelector('input');
      if (input) input.value = '';
    };
    return html`<input
      class="${dateInputStyle}"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      placeholder="${DATE_INPUT_PLACEHOLDER}"
      .value=${initial}
      @input=${onInput}
      @keydown=${onKeyDown}
    />`;
  }

  formattedTempValue$ = computed(() => {
    return this.format(this.tempValue$.value);
  });
  formattedValue$ = computed(() => {
    return (
      this.formattedTempValue$.value ||
      this.format(this.value ? new Date(this.value) : undefined)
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
