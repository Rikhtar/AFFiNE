// [custom] Line patterns for connectors, Mural-style:
//   dash      — 12 on, 12 off (AFFiNE's original)
//   dot       — small square dots (scaled with the line width)
//   long-dash — short dashes with wide gaps
export type ConnectorDash = {
  /** null = solid line */
  dashArray: number[] | null;
  /** square ends for dots, otherwise round */
  lineCap: CanvasLineCap;
};

export function connectorDash(
  strokeStyle: string | undefined,
  strokeWidth: number
): ConnectorDash {
  const w = Math.max(strokeWidth, 1);
  switch (strokeStyle) {
    case 'dash':
      return { dashArray: [12, 12], lineCap: 'round' };
    case 'dot':
      return { dashArray: [w, Math.max(w * 1.6, 4)], lineCap: 'butt' };
    case 'long-dash':
      return { dashArray: [w * 2 + 6, w * 2 + 22], lineCap: 'butt' };
    default:
      return { dashArray: null, lineCap: 'round' };
  }
}
