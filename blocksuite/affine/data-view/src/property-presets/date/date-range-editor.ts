// [custom] Date popup content: start date box, optional end date box
// (Notion-style "End date" switch) and the calendar.
//
// - typing a valid date moves the calendar to it
// - clicking a day fills the active box (start, then end)
// - Enter saves and closes, Escape closes
// - an end date before the start date turns red and is not used
import { DatePicker } from '@blocksuite/affine-components/date-picker';
import { ShadowlessElement } from '@blocksuite/std';
import { html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';

import {
  DATE_INPUT_PLACEHOLDER,
  formatDisplayDate,
  parseDateInput,
} from '../../core/utils/date-format.js';
import {
  dateInputInvalidStyle,
  dateInputStyle,
  dateRangeArrowStyle,
  dateRangeEditorStyle,
  dateRangeInputsStyle,
  dateRangeToggleStyle,
} from './cell-renderer-css.js';

export type DateRangeValue = {
  start?: Date;
  end?: Date;
  endEnabled: boolean;
};

type Field = 'start' | 'end';

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export class DateRangeEditor extends ShadowlessElement {
  @property({ attribute: false })
  accessor initial: DateRangeValue = { endEnabled: false };

  /** Mobile: no auto focus (no keyboard pop-up), compact calendar. */
  @property({ attribute: false })
  accessor mobile = false;

  /** Called whenever the (valid) value changes. */
  @property({ attribute: false })
  accessor onValueChange: (value: DateRangeValue) => void = () => {};

  /** Close the popup (the cell saves the last value). */
  @property({ attribute: false })
  accessor onClose: () => void = () => {};

  @state()
  accessor start: Date | undefined = undefined;

  @state()
  accessor end: Date | undefined = undefined;

  @state()
  accessor endEnabled = false;

  @state()
  accessor active: Field = 'start';

  @state()
  accessor startInvalid = false;

  @state()
  accessor endInvalid = false;

  @query('input[data-field="start"]')
  accessor startInput: HTMLInputElement | null = null;

  @query('input[data-field="end"]')
  accessor endInput: HTMLInputElement | null = null;

  private readonly picker = new DatePicker();

  override connectedCallback() {
    super.connectedCallback();
    this.classList.add(dateRangeEditorStyle);
    this.start = this.initial.start;
    this.end = this.initial.end;
    this.endEnabled = this.initial.endEnabled && !!this.initial.end;

    if (this.mobile) this.picker.padding = 0;
    this.picker.value = (this.start ?? new Date()).getTime();
    this.picker.onChange = (date: Date) => this.pickDate(date);
    this.picker.onClear = () => this.clearAll();
    this.picker.onEscape = () => this.onClose();
  }

  override firstUpdated() {
    // text is only set here (and when the end box appears), never while
    // typing, so the cursor doesn't jump
    if (this.startInput && this.start) {
      this.startInput.value = formatDisplayDate(this.start);
    }
    if (this.endInput && this.end) {
      this.endInput.value = formatDisplayDate(this.end);
    }
    if (!this.mobile) {
      requestAnimationFrame(() => {
        this.startInput?.focus();
        this.startInput?.select();
      });
    }
  }

  private emit() {
    this.onValueChange({
      start: this.start,
      end: this.endEnabled && !this.endInvalid ? this.end : undefined,
      endEnabled: this.endEnabled,
    });
  }

  private checkOrder() {
    this.endInvalid =
      !!this.start &&
      !!this.end &&
      startOfDay(this.end) < startOfDay(this.start);
  }

  private inputFor(field: Field) {
    return field === 'start' ? this.startInput : this.endInput;
  }

  private setField(field: Field, date: Date | undefined, updateInput: boolean) {
    if (field === 'start') {
      this.start = date;
      this.startInvalid = false;
    } else {
      this.end = date;
    }
    this.checkOrder();
    if (updateInput) {
      const input = this.inputFor(field);
      if (input) input.value = date ? formatDisplayDate(date) : '';
    }
    this.emit();
  }

  private pickDate(date: Date) {
    this.setField(this.active, date, true);
    // with an end date: first click = start, next click = end
    if (this.active === 'start' && this.endEnabled) {
      this.active = 'end';
      requestAnimationFrame(() => this.endInput?.focus());
    }
  }

  private clearAll() {
    this.start = undefined;
    this.end = undefined;
    this.startInvalid = false;
    this.endInvalid = false;
    if (this.startInput) this.startInput.value = '';
    if (this.endInput) this.endInput.value = '';
    this.active = 'start';
    this.emit();
  }

  private readonly onFocus = (field: Field) => {
    this.active = field;
    const date = field === 'start' ? this.start : (this.end ?? this.start);
    if (date) this.picker.value = date.getTime();
  };

  private readonly onInput = (field: Field, e: Event) => {
    const text = (e.target as HTMLInputElement).value;
    const date = parseDateInput(text);
    const invalid = !!text.trim() && !date;
    if (field === 'start') this.startInvalid = invalid;
    if (date) {
      this.picker.value = date.getTime();
      this.setField(field, date, false);
    } else if (!text.trim()) {
      this.setField(field, undefined, false);
    } else if (field === 'end') {
      // keep showing red until it's a valid date
      this.endInvalid = true;
      this.emit();
    }
  };

  private readonly onKeyDown = (field: Field, e: KeyboardEvent) => {
    // keep keys away from the table's own shortcuts
    e.stopPropagation();
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (this.startInvalid || (this.endEnabled && this.endInvalid)) return;
      this.onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this.onClose();
    } else if (e.key === 'Tab' && this.endEnabled) {
      // jump between the two boxes
      e.preventDefault();
      const next: Field = field === 'start' ? 'end' : 'start';
      this.inputFor(next)?.focus();
    }
  };

  private readonly toggleEnd = (on: boolean) => {
    this.endEnabled = on;
    if (on) {
      if (!this.end && this.start) this.end = this.start;
      this.checkOrder();
      this.active = 'end';
      requestAnimationFrame(() => {
        if (this.endInput) {
          this.endInput.value = this.end ? formatDisplayDate(this.end) : '';
          this.endInput.focus();
          this.endInput.select();
        }
      });
    } else {
      this.end = undefined;
      this.endInvalid = false;
      this.active = 'start';
    }
    this.emit();
  };

  private renderInput(field: Field, invalid: boolean) {
    const cls = `${dateInputStyle}${invalid ? ` ${dateInputInvalidStyle}` : ''}`;
    return html`<input
      class="${cls}"
      data-field="${field}"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      placeholder="${field === 'start' ? DATE_INPUT_PLACEHOLDER : 'End date'}"
      @focus=${() => this.onFocus(field)}
      @input=${(e: Event) => this.onInput(field, e)}
      @keydown=${(e: KeyboardEvent) => this.onKeyDown(field, e)}
    />`;
  }

  override render() {
    return html`
      <div class="${dateRangeInputsStyle}">
        ${this.renderInput('start', this.startInvalid)}
        ${
          this.endEnabled
            ? html`<span class="${dateRangeArrowStyle}">→</span>
                ${this.renderInput('end', this.endInvalid)}`
            : nothing
        }
      </div>
      <div class="${dateRangeToggleStyle}">
        <span>End date</span>
        <toggle-switch
          .on=${this.endEnabled}
          .onChange=${this.toggleEnd}
        ></toggle-switch>
      </div>
      ${this.picker}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'affine-database-date-range-editor': DateRangeEditor;
  }
}
