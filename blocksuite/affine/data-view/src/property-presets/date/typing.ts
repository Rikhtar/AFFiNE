// [custom] Typing on a selected date cell in a table writes the date straight
// into the cell (no calendar). The table's "type to start editing" handler
// leaves the first key here; keys typed right after it (before the cell has
// switched to its text box) are collected too, so nothing is lost.

const pendingKeys = new Map<string, string>();
let stopCollecting: (() => void) | null = null;

const keyOf = (rowId: string, propertyId: string) => `${rowId}:${propertyId}`;

export const setPendingDateKey = (
  rowId: string,
  propertyId: string,
  key: string
) => {
  const k = keyOf(rowId, propertyId);
  pendingKeys.set(k, key);
  stopCollecting?.();
  const collect = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.tagName === 'INPUT') return;
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    const current = pendingKeys.get(k);
    if (current == null) return;
    e.preventDefault();
    e.stopPropagation();
    pendingKeys.set(k, current + e.key);
  };
  document.addEventListener('keydown', collect, true);
  const timer = setTimeout(() => stop(), 2000);
  const stop = () => {
    clearTimeout(timer);
    document.removeEventListener('keydown', collect, true);
    if (stopCollecting === stop) stopCollecting = null;
  };
  stopCollecting = stop;
};

export const takePendingDateKey = (rowId: string, propertyId: string) => {
  const k = keyOf(rowId, propertyId);
  const key = pendingKeys.get(k);
  pendingKeys.delete(k);
  stopCollecting?.();
  return key;
};
