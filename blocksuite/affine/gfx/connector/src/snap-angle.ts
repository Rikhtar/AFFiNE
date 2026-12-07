// [custom] Shift = straight line: keep a line at 0°, 45°, 90°, … from a fixed
// point (used when drawing a new line and when dragging an existing line's end).
import type { IVec } from '@blocksuite/global/gfx';

export function snapToAngle(fixed: IVec, point: IVec): IVec | null {
  const dx = point[0] - fixed[0];
  const dy = point[1] - fixed[1];
  if (!dx && !dy) return null;
  const step = Math.PI / 4;
  const angle = Math.round(Math.atan2(dy, dx) / step) * step;
  const length = dx * Math.cos(angle) + dy * Math.sin(angle);
  return [
    fixed[0] + length * Math.cos(angle),
    fixed[1] + length * Math.sin(angle),
  ];
}
