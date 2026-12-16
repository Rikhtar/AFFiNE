// [custom] To-do progress: how many to-do checkboxes on a page are ticked.
// Counts every to-do on the page (also inside columns and callouts);
// pages linked from it are NOT counted. Used by the /progress block, page
// cards and lines that are only a page link.
import type { Store, Workspace } from '@blocksuite/store';
import { html, nothing, type TemplateResult } from 'lit';

export type TodoProgress = { done: number; total: number };

export const countTodoProgress = (store: Store): TodoProgress => {
  let done = 0;
  let total = 0;
  for (const model of store.getModelsByFlavour('affine:list')) {
    const props = model.props as { type?: string; checked?: boolean };
    if (props.type !== 'todo') continue;
    total++;
    if (props.checked) done++;
  }
  // [custom] tables count too: every row is a to-do, ticked in the table's
  // first checkbox column (tables without a checkbox column are skipped)
  for (const model of store.getModelsByFlavour('affine:database')) {
    const props = model.props as {
      columns?: { id: string; type: string }[];
      cells?: Record<string, Record<string, { value?: unknown }>>;
    };
    const checkbox = props.columns?.find(column => column.type === 'checkbox');
    if (!checkbox) continue;
    for (const row of model.children) {
      total++;
      if (props.cells?.[row.id]?.[checkbox.id]?.value === true) done++;
    }
  }
  return { done, total };
};

/**
 * Calls `onChange` with the page's to-do progress now and whenever it
 * changes. Loads the page if needed. Returns a function that stops watching.
 */
export const watchStoreTodoProgress = (
  store: Store,
  onChange: (progress: TodoProgress) => void
): (() => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last = '';
  const run = () => {
    timer = undefined;
    const progress = countTodoProgress(store);
    const key = `${progress.done}/${progress.total}`;
    if (key === last) return;
    last = key;
    onChange(progress);
  };
  const schedule = () => {
    timer ??= setTimeout(run, 120);
  };
  const subs = [
    store.slots.blockUpdated.subscribe(schedule),
    store.slots.rootAdded.subscribe(schedule),
  ];
  run();
  return () => {
    if (timer) clearTimeout(timer);
    subs.forEach(sub => sub.unsubscribe());
  };
};

/** Same as `watchStoreTodoProgress`, for another page of the workspace. */
export const watchPageTodoProgress = (
  workspace: Workspace,
  pageId: string,
  onChange: (progress: TodoProgress) => void
): (() => void) => {
  const store = workspace.getDoc(pageId)?.getStore({ id: pageId });
  if (!store) return () => {};
  if (!store.loaded) {
    try {
      store.load();
    } catch (error) {
      console.error(error);
      return () => {};
    }
  }
  return watchStoreTodoProgress(store, onChange);
};

/** [custom] Is the progress bar switched on for links/cards to this page? */
export const isTodoProgressShown = (workspace: Workspace, pageId: string) =>
  !!workspace.meta.getDocMeta(pageId)?.customTodoProgress;

/**
 * Like `watchPageTodoProgress`, but only while the page's "Show to-do
 * progress" switch is on (page ⋯ menu). Gives `null` while it is off.
 */
export const watchLinkedTodoProgress = (
  workspace: Workspace,
  pageId: string,
  onChange: (progress: TodoProgress | null) => void
): (() => void) => {
  let stop: (() => void) | null = null;
  const sync = () => {
    const shown = isTodoProgressShown(workspace, pageId);
    if (shown && !stop) {
      stop = watchPageTodoProgress(workspace, pageId, onChange);
    } else if (!shown && stop) {
      stop();
      stop = null;
      onChange(null);
    }
  };
  const sub = workspace.meta.docMetaUpdated.subscribe(sync);
  sync();
  return () => {
    sub.unsubscribe();
    stop?.();
  };
};

const percentOf = ({ done, total }: TodoProgress) =>
  total ? Math.round((done / total) * 100) : 0;

const BAR_COLOR = 'var(--affine-success-color, #0da26b)';
const TRACK_COLOR = 'rgba(127, 127, 127, 0.2)';

const bar = (percent: number, width: string, height: number) =>
  html`<span
    style="display:inline-block;position:relative;flex:${
      width === '100%' ? '1' : 'none'
    };width:${width};height:${height}px;border-radius:${height}px;background:${TRACK_COLOR};overflow:hidden;vertical-align:middle;"
    ><span
      style="position:absolute;left:0;top:0;bottom:0;width:${percent}%;border-radius:${height}px;background:${BAR_COLOR};transition:width .3s ease;"
    ></span
  ></span>`;

/**
 * - `full`: "6/10 Todo" and a wide bar with "60%" (block, card)
 * - `inline`: small bar + "6/10" next to a page link
 * Shows nothing when the page has no to-dos (except `full` with `showEmpty`).
 */
export const renderTodoProgress = (
  progress: TodoProgress | null,
  mode: 'full' | 'inline',
  options: { showEmpty?: boolean } = {}
): TemplateResult | typeof nothing => {
  if (!progress) return nothing;
  if (!progress.total) {
    return options.showEmpty
      ? html`<div
          data-testid="todo-progress-empty"
          style="font-size:14px;color:var(--affine-text-secondary-color);"
        >
          No to-dos on this page yet — add some with /todo or a table with a
          checkbox column
        </div>`
      : nothing;
  }
  const percent = percentOf(progress);
  if (mode === 'inline') {
    return html`<span
      class="custom-todo-progress-inline"
      data-testid="todo-progress-inline"
      contenteditable="false"
      title="${progress.done} of ${progress.total} to-dos done (${percent}%)"
      style="display:inline-flex;align-items:center;gap:6px;margin-left:10px;font-size:12px;color:var(--affine-text-secondary-color);vertical-align:middle;user-select:none;"
      >${bar(percent, '56px', 6)}<span>${percent}%</span></span
    >`;
  }
  return html`<div
    class="custom-todo-progress-full"
    data-testid="todo-progress-full"
    style="display:flex;flex-direction:column;gap:8px;font-size:14px;color:var(--affine-text-primary-color);"
  >
    <span>${progress.done}/${progress.total} Todo</span>
    <span style="display:flex;align-items:center;gap:10px;">
      <span
        style="min-width:3.2em;color:var(--affine-text-secondary-color);font-variant-numeric:tabular-nums;"
        >${percent}%</span
      >${bar(percent, '100%', 6)}
    </span>
  </div>`;
};
