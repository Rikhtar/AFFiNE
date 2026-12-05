// [custom] Central place for how dates are shown and typed in database/table
// views. Change DATE_DISPLAY_FORMAT here to use another format everywhere.
import { format } from 'date-fns/format';
import { isValid } from 'date-fns/isValid';
import { parse } from 'date-fns/parse';

/** Format used to display dates in table cells and filters. */
export const DATE_DISPLAY_FORMAT = 'dd.MM.yyyy';

/** Placeholder shown in the date input. */
export const DATE_INPUT_PLACEHOLDER = 'DD.MM.YYYY';

export const formatDisplayDate = (value: Date | number) =>
  format(value, DATE_DISPLAY_FORMAT);

// Accepted typed formats, tried in order. Day always comes before month,
// except for the ISO style (yyyy-MM-dd), which is unambiguous.
const INPUT_FORMATS = [
  'd.M.yyyy',
  'd/M/yyyy',
  'd-M-yyyy',
  'd.M.yy',
  'd/M/yy',
  'yyyy-M-d',
  'yyyy/M/d',
  'yyyy.M.d',
  'ddMMyyyy',
];

/**
 * Parse a date typed by the user, e.g. "05.12.2026", "5.12.26", "5/12/2026",
 * "2026-12-05" or "05122026". Returns undefined when the text is not a real
 * date (e.g. "31.02.2026").
 */
export const parseDateInput = (input: string): Date | undefined => {
  const text = input.trim();
  if (!text) return undefined;
  // Day-first dates need a 2- or 4-digit year, so a half-typed "1.1.2"
  // is not read as the year 2002.
  const year = /^\d{1,2}[./-]\d{1,2}[./-](\d+)$/.exec(text)?.[1];
  if (year && year.length !== 2 && year.length !== 4) {
    return undefined;
  }
  for (const fmt of INPUT_FORMATS) {
    const date = parse(text, fmt, new Date());
    // date-fns accepts "1.1.20261" as year 20261 for some patterns; keep it sane
    if (
      isValid(date) &&
      date.getFullYear() >= 1000 &&
      date.getFullYear() <= 9999
    ) {
      return date;
    }
  }
  return undefined;
};
