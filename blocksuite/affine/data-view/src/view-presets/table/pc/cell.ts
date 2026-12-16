import { SignalWatcher, WithDisposable } from '@blocksuite/global/lit';
import { ShadowlessElement } from '@blocksuite/std';
import { computed, signal } from '@preact/signals-core';
import { css } from 'lit';
import { property } from 'lit/decorators.js';

import { renderUniLit } from '../../../core/index.js';
import type {
  CellRenderProps,
  DataViewCellLifeCycle,
} from '../../../core/property/index.js';
import {
  TableViewAreaSelection,
  TableViewRowSelection,
  type TableViewSelectionWithType,
} from '../selection';
import type { TableProperty } from '../table-view-manager.js';
import type { TableGroup } from './group.js';
import type { TableViewUILogic } from './table-view-ui-logic.js';
export class TableViewCellContainer extends SignalWatcher(
  WithDisposable(ShadowlessElement)
) {
  static override styles = css`
    dv-table-view-cell-container {
      display: flex;
      align-items: start;
      width: 100%;
      height: 100%;
      border: none;
      outline: none;
    }

    dv-table-view-cell-container * {
      box-sizing: border-box;
    }

    dv-table-view-cell-container uni-lit > *:first-child {
      padding: 6px;
    }
  `;

  private readonly _cell$ = signal<DataViewCellLifeCycle>();

  @property({ attribute: false })
  accessor column!: TableProperty;

  @property({ attribute: false })
  accessor rowId!: string;

  private _tagDraft: string | undefined;

  setTagDraft(value: string) {
    this._tagDraft = value;
  }

  consumeTagDraft(): string | undefined {
    const value = this._tagDraft;
    this._tagDraft = undefined;
    return value;
  }

  cell$ = computed(() => {
    return this.column.cellGetOrCreate(this.rowId);
  });

  selectCurrentCell = (editing: boolean) => {
    if (this.view.readonly$.value) {
      return;
    }
    const selectionView = this.selectionController;
    if (selectionView) {
      const selection = selectionView.selection;
      const shouldEnterEditMode =
        editing && this.cell?.beforeEnterEditMode() !== false;
      if (selection && this.isSelected(selection) && shouldEnterEditMode) {
        selectionView.selection = TableViewAreaSelection.create({
          groupKey: this.groupKey,
          focus: {
            rowIndex: this.rowIndex,
            columnIndex: this.columnIndex,
          },
          isEditing: true,
        });
      } else {
        selectionView.selection = TableViewAreaSelection.create({
          groupKey: this.groupKey,
          focus: {
            rowIndex: this.rowIndex,
            columnIndex: this.columnIndex,
          },
          isEditing: false,
        });
      }
    }
  };

  get cell(): DataViewCellLifeCycle | undefined {
    return this._cell$.value;
  }

  private get groupKey() {
    return this.closest<TableGroup>('affine-data-view-table-group')?.group?.key;
  }

  private get selectionController() {
    return this.tableViewLogic.selectionController;
  }

  override connectedCallback() {
    super.connectedCallback();
    this._disposables.addFromEvent(this, 'click', (e: MouseEvent) => {
      // [custom] Ctrl/Cmd+click: pick separate records (row selection)
      const selection = this.selectionController?.selection;
      if ((e.ctrlKey || e.metaKey) && selection && !this.view.readonly$.value) {
        const controller = this.selectionController;
        if (selection.selectionType === 'area') {
          if (selection.isEditing) return;
          const rowEls = [...(controller.rows(selection.groupKey) ?? [])];
          const start =
            selection.rowsSelection?.start ?? selection.focus.rowIndex;
          const end = selection.rowsSelection?.end ?? selection.focus.rowIndex;
          const rows = rowEls
            .slice(start, end + 1)
            .map(el => ({ id: el.rowId, groupKey: selection.groupKey }));
          controller.selection = TableViewRowSelection.create({ rows });
        }
        controller.toggleRow(this.rowId, this.groupKey);
        return;
      }
      // [custom] Shift+click: select from the current cell to this one
      if (
        e.shiftKey &&
        selection &&
        selection.selectionType === 'area' &&
        !selection.isEditing &&
        selection.groupKey === this.groupKey
      ) {
        const { focus } = selection;
        this.selectionController.selection = TableViewAreaSelection.create({
          groupKey: this.groupKey,
          focus,
          rowsSelection: {
            start: Math.min(focus.rowIndex, this.rowIndex),
            end: Math.max(focus.rowIndex, this.rowIndex),
          },
          columnsSelection: {
            start: Math.min(focus.columnIndex, this.columnIndex),
            end: Math.max(focus.columnIndex, this.columnIndex),
          },
          isEditing: false,
        });
        return;
      }
      if (!this.isEditing$.value) {
        // [custom] date cells: a click only selects; double-click (or Enter)
        // opens the calendar, typing writes the date into the cell
        const isDate = this.column.type$.value === 'date';
        this.selectCurrentCell(!this.column.readonly$.value && !isDate);
      }
    });
    this._disposables.addFromEvent(this, 'dblclick', () => {
      if (
        this.column.type$.value === 'date' &&
        !this.column.readonly$.value &&
        !this.isEditing$.value
      ) {
        this.selectCurrentCell(true);
      }
    });
  }

  isSelected(selection: TableViewSelectionWithType) {
    if (selection.selectionType !== 'area') {
      return false;
    }
    if (selection.groupKey !== this.groupKey) {
      return;
    }
    if (selection.focus.columnIndex !== this.columnIndex) {
      return;
    }
    return selection.focus.rowIndex === this.rowIndex;
  }

  override render() {
    const renderer = this.column.renderer$.value;
    if (!renderer) {
      return;
    }
    const { view } = renderer;
    this.view.lockRows(this.isEditing$.value);
    this.dataset['editing'] = `${this.isEditing$.value}`;
    const props: CellRenderProps = {
      cell: this.cell$.value,
      isEditing$: this.isEditing$,
      selectCurrentCell: this.selectCurrentCell,
    };

    return renderUniLit(view, props, {
      ref: this._cell$,
      style: {
        display: 'contents',
      },
    });
  }

  @property({ attribute: false })
  accessor columnId!: string;

  @property({ attribute: false })
  accessor columnIndex!: number;

  isEditing$ = signal(false);

  @property({ attribute: false })
  accessor rowIndex!: number;

  get view() {
    return this.tableViewLogic.view;
  }

  @property({ attribute: false })
  accessor tableViewLogic!: TableViewUILogic;
}

declare global {
  interface HTMLElementTagNameMap {
    'dv-table-view-cell-container': TableViewCellContainer;
  }
}
