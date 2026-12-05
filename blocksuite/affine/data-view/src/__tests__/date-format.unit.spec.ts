// [custom] tests for typed / displayed table dates
import { describe, expect, test } from 'vitest';

import {
  formatDisplayDate,
  parseDateInput,
} from '../core/utils/date-format.js';

const show = (text: string) => {
  const date = parseDateInput(text);
  return date ? formatDisplayDate(date) : undefined;
};

describe('date format', () => {
  test('displays as DD.MM.YYYY', () => {
    expect(formatDisplayDate(new Date(2026, 11, 5))).toBe('05.12.2026');
  });

  test('parses common typed dates (day first)', () => {
    expect(show('05.12.2026')).toBe('05.12.2026');
    expect(show('5.12.2026')).toBe('05.12.2026');
    expect(show('5.12.26')).toBe('05.12.2026');
    expect(show('5/12/2026')).toBe('05.12.2026');
    expect(show('5-12-2026')).toBe('05.12.2026');
    expect(show('05122026')).toBe('05.12.2026');
    expect(show(' 12.5.2026 ')).toBe('12.05.2026');
  });

  test('parses ISO dates', () => {
    expect(show('2026-12-05')).toBe('05.12.2026');
  });

  test('rejects invalid or half-typed dates', () => {
    expect(show('')).toBeUndefined();
    expect(show('31.02.2026')).toBeUndefined();
    expect(show('13.13.2026')).toBeUndefined();
    expect(show('1.1.2')).toBeUndefined();
    expect(show('1.1.202')).toBeUndefined();
    expect(show('05.12.2026x')).toBeUndefined();
    expect(show('hello')).toBeUndefined();
  });
});
