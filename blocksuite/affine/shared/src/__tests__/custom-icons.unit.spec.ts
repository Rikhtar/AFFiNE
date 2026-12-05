// [custom] tests for the extra icon kinds' safety checks
import { describe, expect, test } from 'vitest';

import {
  isSafeImageDataUrl,
  sanitizeIconColor,
  sanitizeIconNodes,
} from '../services/icon-picker-service/custom-icons.js';

describe('sanitizeIconNodes', () => {
  test('keeps simple shapes', () => {
    const nodes = [
      ['path', { d: 'M15 21v-8a1 1 0 0 0-1-1h-4' }],
      ['circle', { cx: 12, cy: 12, r: 3 }],
    ];
    expect(sanitizeIconNodes(nodes)).toEqual([
      ['path', { d: 'M15 21v-8a1 1 0 0 0-1-1h-4' }],
      ['circle', { cx: '12', cy: '12', r: '3' }],
    ]);
  });

  test('drops scripts, event handlers and odd values', () => {
    const nodes = [
      ['script', { src: 'x' }],
      ['foreignObject', {}],
      ['path', { d: 'M0 0', onload: 'alert(1)', style: 'x' }],
      ['rect', { x: 'url(javascript:alert(1))', y: 2 }],
      ['circle', { fill: 'url(#x)', r: 2 }],
      ['circle', { fill: 'currentColor', r: 2 }],
    ];
    expect(sanitizeIconNodes(nodes)).toEqual([
      ['path', { d: 'M0 0' }],
      ['rect', { y: '2' }],
      ['circle', { r: '2' }],
      ['circle', { fill: 'currentColor', r: '2' }],
    ]);
  });

  test('handles junk input', () => {
    expect(sanitizeIconNodes(null)).toEqual([]);
    expect(sanitizeIconNodes('path')).toEqual([]);
    expect(sanitizeIconNodes([['path']])).toEqual([]);
  });
});

describe('isSafeImageDataUrl', () => {
  test('accepts small image data urls', () => {
    expect(isSafeImageDataUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
    expect(isSafeImageDataUrl('data:image/webp;base64,UklGRg==')).toBe(true);
  });
  test('rejects everything else', () => {
    expect(isSafeImageDataUrl('https://example.com/x.png')).toBe(false);
    expect(isSafeImageDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(
      false
    );
    expect(isSafeImageDataUrl('data:image/png;base64,abc")')).toBe(false);
    expect(isSafeImageDataUrl(undefined)).toBe(false);
  });
});

describe('sanitizeIconColor', () => {
  test('accepts colors and theme variables', () => {
    expect(sanitizeIconColor('var(--affine-v2-block-callout-icon-blue)')).toBe(
      'var(--affine-v2-block-callout-icon-blue)'
    );
    expect(sanitizeIconColor('#ff0000')).toBe('#ff0000');
  });
  test('rejects css injection', () => {
    expect(sanitizeIconColor('red; background: url(x)')).toBeUndefined();
    expect(sanitizeIconColor('expression(alert(1))')).toBeUndefined();
  });
});
