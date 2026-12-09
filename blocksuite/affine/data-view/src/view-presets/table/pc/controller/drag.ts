// related component

import type { InsertToPosition } from '@blocksuite/affine-shared/utils';
import type { ReactiveController } from 'lit';

import { startDrag } from '../../../../core/utils/drag.js';
import { TableRowView } from '../row/row.js';
import type { TableViewUILogic } from '../table-view-ui-logic.js';

export class TableDragController implements ReactiveController {
  dragStart = (rowView: TableRowView, evt: PointerEvent) => {
    const eleRect = rowView.getBoundingClientRect();
    const offsetLeft = evt.x - eleRect.left;
    const offsetTop = evt.y - eleRect.top;
    const preview = createDragPreview(
      rowView,
      evt.x - offsetLeft,
      evt.y - offsetTop
    );
    const fromGroup = rowView.groupKey;

    startDrag<
      | undefined
      | {
          type: 'self';
          groupKey?: string;
          position: InsertToPosition;
          into?: string; // [custom] sub-items: nest under this row
        }
      | { type: 'out'; callback: () => void },
      PointerEvent
    >(evt, {
      onDrag: () => undefined,
      onMove: evt => {
        preview.display(evt.x - offsetLeft, evt.y - offsetTop);
        if (!this.host?.contains(evt.target as Node)) {
          const callback = this.logic.root.config.onDrag;
          if (callback) {
            this.dropPreview.remove();
            return {
              type: 'out',
              callback: callback(evt, rowView.rowId),
            };
          }
          return;
        }
        const result = this.showIndicator(evt, rowView.rowId);
        if (result) {
          return {
            type: 'self',
            groupKey: result.groupKey,
            position: result.position,
            into: result.into,
          };
        }
        return;
      },
      onClear: () => {
        preview.remove();
        this.dropPreview.remove();
      },
      onDrop: result => {
        if (!result) {
          return;
        }
        if (result.type === 'out') {
          result.callback();
          return;
        }
        if (result.type === 'self') {
          const view = this.logic.view;
          const row = view.rowGetOrCreate(rowView.rowId);
          // [custom] sub-items: nest, or take the parent of the drop place
          if (view.subItemsActive$.value) {
            const pos =
              typeof result.position === 'object' ? result.position : undefined;
            const target = result.into ?? pos?.id;
            if (target && view.isSubItemOf(target, rowView.rowId)) return;
            if (result.into) {
              const position = view.subItemInsertPosition(result.into);
              view.subItemSetParent(rowView.rowId, result.into);
              if (position.id !== rowView.rowId) row.move(position);
              return;
            }
            const targetId = pos?.id;
            if (!targetId || !pos) return;
            const firstChild =
              !pos.before && !view.subItemCollapsed$.value.has(targetId)
                ? view.subItemTree$.value.children.get(targetId)?.[0]
                : undefined;
            if (firstChild && firstChild.rowId !== rowView.rowId) {
              view.subItemSetParent(rowView.rowId, targetId);
              row.move({ id: firstChild.rowId, before: true });
              return;
            }
            view.subItemSetParent(
              rowView.rowId,
              view.subItemParent(targetId) ?? null
            );
          }
          row.move(result.position, fromGroup, result.groupKey);
        }
      },
    });
  };

  dropPreview = createDropPreview();

  getInsertPosition = (
    evt: MouseEvent,
    dragRowId?: string
  ):
    | {
        groupKey: string | undefined;
        position: InsertToPosition;
        y: number;
        width: number;
        x: number;
        into?: string;
        height?: number;
      }
    | undefined => {
    const y = evt.y;
    const tableRect = this.host
      ?.querySelector('affine-data-view-table-group')
      ?.getBoundingClientRect();
    const rows = this.host?.querySelectorAll('data-view-table-row');
    if (!rows || !tableRect || y < tableRect.top) {
      return;
    }
    for (let i = 0; i < rows.length; i++) {
      const row = rows.item(i);
      const rect = row.getBoundingClientRect();
      const mid = (rect.top + rect.bottom) / 2;
      // [custom] sub-items: the middle half of a row = nest under it
      const rowId = row.dataset.rowId as string;
      if (
        y < rect.bottom &&
        dragRowId &&
        rowId !== dragRowId &&
        this.logic.view.subItemsActive$.value &&
        y > rect.top + rect.height * 0.25 &&
        y < rect.bottom - rect.height * 0.25
      ) {
        if (this.logic.view.isSubItemOf(rowId, dragRowId)) return;
        return {
          groupKey: row.groupKey,
          position: { id: rowId, before: false },
          into: rowId,
          y: rect.top,
          height: rect.height,
          width: tableRect.width,
          x: tableRect.left,
        };
      }
      if (y < rect.bottom) {
        return {
          groupKey: row.groupKey,
          position: {
            id: row.dataset.rowId as string,
            before: y < mid,
          },
          y: y < mid ? rect.top : rect.bottom,
          width: tableRect.width,
          x: tableRect.left,
        };
      }
    }
    return;
  };

  showIndicator = (evt: MouseEvent, dragRowId?: string) => {
    const position = this.getInsertPosition(evt, dragRowId);
    if (position?.into) {
      // keep the box inside the visible part of a wide (scrolled) table
      const visible =
        this.logic.scrollContainer$.value?.getBoundingClientRect();
      const left = Math.max(position.x, visible?.left ?? position.x);
      const right = Math.min(
        position.x + position.width,
        visible?.right ?? position.x + position.width
      );
      this.dropPreview.displayBox(
        left,
        position.y,
        Math.max(right - left, 40),
        position.height ?? 34
      );
    } else if (position) {
      this.dropPreview.display(position.x, position.y, position.width);
    } else {
      this.dropPreview.remove();
    }
    return position;
  };

  constructor(private readonly logic: TableViewUILogic) {}

  get host() {
    return this.logic.ui$.value;
  }

  hostConnected() {
    this.host?.disposables.add(
      this.logic.handleEvent('dragStart', context => {
        if (this.logic.view.readonly$.value) {
          return;
        }
        const event = context.get('pointerState').raw;
        const target = event.target;
        if (
          target instanceof Element &&
          this.host?.contains(target) &&
          target.closest('.data-view-table-view-drag-handler')
        ) {
          event.preventDefault();
          const row = target.closest('data-view-table-row');
          if (row) {
            getSelection()?.removeAllRanges();
            this.dragStart(row, event);
          }
          return true;
        }
        return false;
      })
    );
  }
}

const createDragPreview = (row: TableRowView, x: number, y: number) => {
  const div = document.createElement('div');
  const cloneRow = new TableRowView();
  cloneRow.rowIndex = row.rowIndex;
  cloneRow.rowId = row.rowId;
  cloneRow.tableViewLogic = row.tableViewLogic;
  div.append(cloneRow);
  div.className = 'with-data-view-css-variable';
  div.style.width = `${row.getBoundingClientRect().width}px`;
  div.style.position = 'fixed';
  div.style.pointerEvents = 'none';
  div.style.opacity = '0.5';
  div.style.backgroundColor = 'var(--affine-background-primary-color)';
  div.style.boxShadow = 'var(--affine-shadow-2)';
  div.style.left = `${x}px`;
  div.style.top = `${y}px`;
  div.style.zIndex = '9999';
  document.body.append(div);
  return {
    display(x: number, y: number) {
      div.style.left = `${Math.round(x)}px`;
      div.style.top = `${Math.round(y)}px`;
    },
    remove() {
      div.remove();
    },
  };
};
const createDropPreview = () => {
  const div = document.createElement('div');
  div.dataset.isDropPreview = 'true';
  div.style.pointerEvents = 'none';
  div.style.position = 'fixed';
  div.style.zIndex = '9999';
  div.style.height = '2px';
  div.style.borderRadius = '1px';
  div.style.backgroundColor = 'var(--affine-primary-color)';
  div.style.boxShadow = '0px 0px 8px 0px rgba(30, 150, 235, 0.35)';
  return {
    display(x: number, y: number, width: number) {
      document.body.append(div);
      div.style.left = `${x}px`;
      div.style.top = `${y - 2}px`;
      div.style.width = `${width}px`;
      div.style.height = '2px';
      div.style.backgroundColor = 'var(--affine-primary-color)';
      div.style.border = 'none';
    },
    // [custom] sub-items: a box around the row the item will be nested in
    displayBox(x: number, y: number, width: number, height: number) {
      document.body.append(div);
      div.style.left = `${x}px`;
      div.style.top = `${y}px`;
      div.style.width = `${width}px`;
      div.style.height = `${height}px`;
      div.style.backgroundColor = 'transparent';
      div.style.border = '2px solid var(--affine-primary-color)';
      div.style.boxSizing = 'border-box';
    },
    remove() {
      div.remove();
    },
  };
};
