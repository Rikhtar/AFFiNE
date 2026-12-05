// [custom] Turn an uploaded picture into a small square icon image.

export type IconFit = 'fill' | 'fit';
export type IconMode = 'original' | 'color';

/** Size of the stored icon in pixels (sharp on high-res screens). */
export const ICON_SIZE = 96;

export const ACCEPTED_TYPES = 'image/png,image/jpeg,image/webp,image/svg+xml';
const MAX_FILE_BYTES = 15 * 1024 * 1024;

export async function loadImage(file: File): Promise<HTMLImageElement> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('This picture is too big (max 15 MB).');
  }
  if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) {
    throw new Error('Please choose a PNG, JPG, WEBP or SVG picture.');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    // the decoded image stays usable for drawing
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}

/**
 * Draw the picture into a square.
 * - fill: crop the middle so the whole square is covered
 * - fit: show the whole picture, empty space stays transparent
 * - color mode: keep only the shape (alpha). Pictures without transparency
 *   (e.g. a black logo on white) use darkness as the shape instead.
 */
export function renderIcon(
  img: HTMLImageElement,
  fit: IconFit,
  mode: IconMode
): string {
  const size = ICON_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');

  const w = img.naturalWidth || img.width || size;
  const h = img.naturalHeight || img.height || size;
  const scale =
    fit === 'fill'
      ? Math.max(size / w, size / h)
      : Math.min(size / w, size / h);
  const dw = w * scale;
  const dh = h * scale;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

  if (mode === 'color') {
    const hasOwnTransparency = imageHasTransparency(img);
    const data = ctx.getImageData(0, 0, size, size);
    const px = data.data;
    for (let i = 0; i < px.length; i += 4) {
      let alpha = px[i + 3];
      if (!hasOwnTransparency && alpha > 0) {
        // no transparency: darkness becomes the shape (padding stays empty)
        const lum = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
        alpha = Math.min(alpha, Math.round(Math.min(255, (255 - lum) * 1.4)));
      }
      px[i] = 0;
      px[i + 1] = 0;
      px[i + 2] = 0;
      px[i + 3] = alpha;
    }
    ctx.putImageData(data, 0, 0);
    return canvas.toDataURL('image/png');
  }

  // webp keeps it small; browsers that can't write webp fall back to png
  const webp = canvas.toDataURL('image/webp', 0.9);
  return webp.startsWith('data:image/webp')
    ? webp
    : canvas.toDataURL('image/png');
}

/** True when the picture itself has see-through parts (e.g. a PNG logo). */
function imageHasTransparency(img: HTMLImageElement): boolean {
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.drawImage(img, 0, 0, size, size);
  const px = ctx.getImageData(0, 0, size, size).data;
  let transparent = 0;
  for (let i = 3; i < px.length; i += 4) {
    if (px[i] < 250) transparent++;
  }
  return transparent > size * size * 0.02;
}
