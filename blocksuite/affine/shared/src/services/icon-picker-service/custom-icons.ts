// [custom] Extra page/callout icon kinds:
//  - "lucide": an icon from the Lucide set, stored as its shapes (so the
//    icon library itself is only needed by the picker)
//  - "image": an uploaded picture, stored as a small square data URL,
//    shown as-is or as a single-color silhouette
//
// The stored data is checked before drawing (only simple SVG shapes and
// image data URLs are allowed), so icon data can't inject anything else.

export type IconNode = [string, Record<string, string | number>];

/** Lucide styles: outline (Lucide), filled (filled-lucide), duotone
 * (lucide-extended). Old icons without a style are outline. */
export type LucideIconStyle = 'outline' | 'filled' | 'duotone';

const ALLOWED_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'ellipse',
  'polyline',
  'polygon',
]);

const ALLOWED_ATTRS = new Set([
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'x2',
  'y1',
  'y2',
  'width',
  'height',
  'points',
  'fill',
  // used by filled / duotone icons
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'opacity',
  'fill-rule',
  'clip-rule',
]);

/** Attributes that only take a few fixed words. */
const ALLOWED_WORDS: Record<string, Set<string>> = {
  fill: new Set(['none', 'currentColor']),
  stroke: new Set(['none', 'currentColor']),
  'stroke-linecap': new Set(['round', 'butt', 'square']),
  'stroke-linejoin': new Set(['round', 'miter', 'bevel']),
  'fill-rule': new Set(['evenodd', 'nonzero']),
  'clip-rule': new Set(['evenodd', 'nonzero']),
};
const NUMBER_ONLY = new Set(['stroke-width', 'opacity']);

const SAFE_VALUE = /^[\d\s.,+\-a-zA-Z]*$/;

/** Keep only simple SVG shapes with plain numeric/path attributes. */
export function sanitizeIconNodes(nodes: unknown): IconNode[] {
  if (!Array.isArray(nodes)) return [];
  const result: IconNode[] = [];
  for (const node of nodes.slice(0, 64)) {
    if (!Array.isArray(node) || node.length < 2) continue;
    const [tag, attrs] = node as [unknown, unknown];
    if (typeof tag !== 'string' || !ALLOWED_TAGS.has(tag)) continue;
    if (!attrs || typeof attrs !== 'object') continue;
    const clean: Record<string, string> = {};
    for (const [key, value] of Object.entries(attrs)) {
      if (!ALLOWED_ATTRS.has(key)) continue;
      const text = String(value);
      if (text.length > 4000 || !SAFE_VALUE.test(text)) continue;
      if (ALLOWED_WORDS[key] && !ALLOWED_WORDS[key].has(text)) continue;
      if (NUMBER_ONLY.has(key) && !/^\d*\.?\d+$/.test(text)) continue;
      clean[key] = text;
    }
    result.push([tag, clean]);
  }
  return result;
}

const IMAGE_DATA_URL =
  /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

/** Only small base64 PNG/JPEG/WEBP data URLs are accepted. */
export function isSafeImageDataUrl(src: unknown): src is string {
  return (
    typeof src === 'string' && src.length < 400_000 && IMAGE_DATA_URL.test(src)
  );
}

/** Only plain colors / CSS variables are accepted. */
export function sanitizeIconColor(color: unknown): string | undefined {
  if (typeof color !== 'string') return undefined;
  return /^(#[0-9a-fA-F]{3,8}|var\(--[\w-]+(,\s*#[0-9a-fA-F]{3,8})?\)|[a-zA-Z]+)$/.test(
    color.trim()
  )
    ? color.trim()
    : undefined;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Attributes of the outer <svg> for each Lucide style. */
export function lucideRootAttributes(style: unknown): Record<string, string> {
  if (style === 'filled') {
    return { fill: 'currentColor', stroke: 'none' };
  }
  // outline and duotone (duotone shapes set their own fill / stroke)
  return {
    fill: 'none',
    stroke: style === 'duotone' ? 'none' : 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  };
}

/** Build an <svg> element for a Lucide icon (for lit / plain DOM). */
export function createLucideIconElement(
  nodes: unknown,
  color?: string,
  size = '1em',
  style?: unknown
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  for (const [key, value] of Object.entries(lucideRootAttributes(style))) {
    svg.setAttribute(key, value);
  }
  const safeColor = sanitizeIconColor(color);
  if (safeColor) svg.style.color = safeColor;
  for (const [tag, attrs] of sanitizeIconNodes(nodes)) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, String(value));
    }
    svg.append(el);
  }
  return svg;
}

/** Build an element for an uploaded image icon (for lit / plain DOM). */
export function createImageIconElement(
  src: unknown,
  color?: string,
  size = '1em'
): HTMLElement {
  if (!isSafeImageDataUrl(src)) {
    return document.createElement('span');
  }
  const safeColor = sanitizeIconColor(color);
  if (safeColor) {
    // single color: use the picture's shape as a mask
    const span = document.createElement('span');
    Object.assign(span.style, {
      display: 'inline-block',
      width: size,
      height: size,
      backgroundColor: safeColor,
      maskImage: `url("${src}")`,
      webkitMaskImage: `url("${src}")`,
      maskSize: 'contain',
      webkitMaskSize: 'contain',
      maskRepeat: 'no-repeat',
      webkitMaskRepeat: 'no-repeat',
      maskPosition: 'center',
      webkitMaskPosition: 'center',
    });
    return span;
  }
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  Object.assign(img.style, {
    width: size,
    height: size,
    objectFit: 'cover',
    borderRadius: '3px',
    display: 'inline-block',
  });
  return img;
}
