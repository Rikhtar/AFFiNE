import {
  insertPositionToIndex,
  type InsertToPosition,
} from '@blocksuite/affine-shared/utils';
import { computed, type ReadonlySignal, signal } from '@preact/signals-core';

import { evalFilter } from '../../core/filter/eval.js';
import { generateDefaultValues } from '../../core/filter/generate-default-values.js';
import { FilterTrait, filterTraitKey } from '../../core/filter/trait.js';
import type { FilterGroup } from '../../core/filter/types.js';
import { emptyFilterGroup } from '../../core/filter/utils.js';
import {
  GroupTrait,
  groupTraitKey,
  sortByManually,
} from '../../core/group-by/trait.js';
import { fromJson } from '../../core/property/utils';
import { SortManager, sortTraitKey } from '../../core/sort/manager.js';
import { PropertyBase } from '../../core/view-manager/property.js';
import { type Row, RowBase } from '../../core/view-manager/row.js';
import {
  type SingleView,
  SingleViewBase,
} from '../../core/view-manager/single-view.js';
import type { ViewManager } from '../../core/view-manager/view-manager.js';
import { DEFAULT_COLUMN_MIN_WIDTH, DEFAULT_COLUMN_WIDTH } from './consts.js';
import type { TableViewData } from './define.js';

export const materializeColumnsByPropertyIds = (
  columns: TableColumnData[],
  propertyIds: string[],
  getDefaultWidth: (id: string) => number = () => DEFAULT_COLUMN_WIDTH
) => {
  const needShow = new Set(propertyIds);
  const orderedColumns: TableColumnData[] = [];

  for (const column of columns) {
    if (needShow.has(column.id)) {
      orderedColumns.push(column);
      needShow.delete(column.id);
    }
  }

  for (const id of needShow) {
    orderedColumns.push({ id, width: getDefaultWidth(id), hide: undefined });
  }

  return orderedColumns;
};

export const materializeTableColumns = (
  columns: TableColumnData[],
  propertyIds: string[],
  getDefaultWidth?: (id: string) => number
) => {
  const nextColumns = materializeColumnsByPropertyIds(
    columns,
    propertyIds,
    getDefaultWidth
  );
  const unchanged =
    columns.length === nextColumns.length &&
    columns.every((column, index) => {
      const nextColumn = nextColumns[index];
      return (
        nextColumn != null &&
        column.id === nextColumn.id &&
        column.hide === nextColumn.hide
      );
    });

  return unchanged ? columns : nextColumns;
};

export class TableSingleView extends SingleViewBase<TableViewData> {
  propertiesRaw$ = computed(() => {
    const needShow = new Set(this.dataSource.properties$.value);
    const result: string[] = [];
    this.data$.value?.columns.forEach(v => {
      if (needShow.has(v.id)) {
        result.push(v.id);
        needShow.delete(v.id);
      }
    });
    result.push(...needShow);
    return result.map(id => this.propertyGetOrCreate(id));
  });

  properties$ = computed(() => {
    return this.propertiesRaw$.value.filter(property => !property.hide$.value);
  });

  private readonly filter$ = computed(() => {
    return this.data$.value?.filter ?? emptyFilterGroup;
  });

  private readonly groupBy$ = computed(() => {
    return this.data$.value?.groupBy;
  });

  private readonly sortList$ = computed(() => {
    return this.data$.value?.sort;
  });

  private readonly sortManager = this.traitSet(
    sortTraitKey,
    new SortManager(this.sortList$, this, {
      setSortList: sortList => {
        this.dataUpdate(data => {
          return {
            sort: {
              ...data.sort,
              ...sortList,
            },
          };
        });
      },
    })
  );

  detailProperties$ = computed(() => {
    return this.propertiesRaw$.value.filter(
      property => property.type$.value !== 'title'
    );
  });

  filterTrait = this.traitSet(
    filterTraitKey,
    new FilterTrait(this.filter$, this, {
      filterSet: (filter: FilterGroup) => {
        this.dataUpdate(() => {
          return {
            filter,
          };
        });
      },
    })
  );

  groupTrait = this.traitSet(
    groupTraitKey,
    new GroupTrait(this.groupBy$, this, {
      groupBySet: groupBy => {
        this.dataUpdate(() => {
          return {
            groupBy,
          };
        });
      },
      sortGroup: (ids, asc) => {
        const sorted = sortByManually(
          ids,
          v => v,
          this.groupProperties.map(v => v.key)
        );
        // If descending order is requested, reverse the sorted array
        return asc === false ? sorted.reverse() : sorted;
      },
      sortRow: (key, rows) => {
        const property = this.groupProperties.find(v => v.key === key);
        return sortByManually(
          rows,
          v => v.rowId,
          property?.manuallyCardSort ?? []
        );
      },
      changeGroupSort: keys => {
        const map = new Map(this.groupProperties.map(v => [v.key, v]));
        this.dataUpdate(() => {
          return {
            groupProperties: keys.map(key => {
              const property = map.get(key);
              if (property) {
                return property;
              }
              return {
                key,
                hide: false,
                manuallyCardSort: [],
              };
            }),
          };
        });
      },
      changeRowSort: (groupKeys, groupKey, keys) => {
        const map = new Map(this.groupProperties.map(v => [v.key, v]));
        this.dataUpdate(() => {
          return {
            groupProperties: groupKeys.map(key => {
              if (key === groupKey) {
                const group = map.get(key);
                return group
                  ? {
                      ...group,
                      manuallyCardSort: keys,
                    }
                  : {
                      key,
                      hide: false,
                      manuallyCardSort: keys,
                    };
              } else {
                return (
                  map.get(key) ?? {
                    key,
                    hide: false,
                    manuallyCardSort: [],
                  }
                );
              }
            }),
          };
        });
      },
      changeGroupHide: (key, hide) => {
        this.dataUpdate(() => {
          const list = [...this.groupProperties];
          const idx = list.findIndex(g => g.key === key);
          if (idx >= 0) {
            const target = list[idx];
            if (!target) {
              return { groupProperties: list };
            }
            list[idx] = { ...target, hide };
          } else {
            const order = (this.groupTrait.groupsDataListAll$.value ?? [])
              .map(g => g?.key)
              .filter((k): k is string => !!k);
            let insertPos = 0;
            for (const k of order) {
              if (k === key) break;
              if (list.some(g => g.key === k)) insertPos++;
            }
            list.splice(insertPos, 0, { key, hide, manuallyCardSort: [] });
          }
          return { groupProperties: list };
        });
      },
    })
  );

  mainProperties$ = computed(() => {
    return (
      this.data$.value?.header ?? {
        titleColumn: this.propertiesRaw$.value.find(
          property => property.type$.value === 'title'
        )?.id,
        iconColumn: 'type',
      }
    );
  });

  readonly$ = computed(() => {
    return this.manager.readonly$.value;
  });

  get groupProperties() {
    return this.data$.value?.groupProperties ?? [];
  }

  get name(): string {
    return this.data$.value?.name ?? '';
  }

  override get type(): string {
    return this.data$.value?.mode ?? 'table';
  }

  isShow(rowId: string): boolean {
    if (this.filter$.value?.conditions.length) {
      const rowMap = Object.fromEntries(
        this.propertiesRaw$.value.map(column => [
          column.id,
          column.cellGetOrCreate(rowId).jsonValue$.value,
        ])
      );
      return evalFilter(this.filter$.value, rowMap);
    }
    return true;
  }

  propertyGetOrCreate(columnId: string): TableProperty {
    return new TableProperty(this, columnId);
  }

  override rowGetOrCreate(rowId: string): TableRow {
    return new TableRow(this, rowId);
  }

  override rowAdd(
    insertPosition: InsertToPosition | number,
    groupKey?: string
  ): string {
    const id = super.rowAdd(insertPosition);

    const filter = this.filter$.value;
    if (filter.conditions.length > 0) {
      const defaultValues = generateDefaultValues(filter, this.vars$.value);
      Object.entries(defaultValues).forEach(([propertyId, jsonValue]) => {
        const property = this.propertyGetOrCreate(propertyId);
        const propertyMeta = property.meta$.value;
        if (propertyMeta) {
          const value = fromJson(propertyMeta.config, {
            value: jsonValue,
            data: property.data$.value,
            dataSource: this.dataSource,
          });
          this.cellGetOrCreate(id, propertyId).valueSet(value);
        }
      });
    }

    if (groupKey && id) {
      this.groupTrait.addToGroup(id, groupKey);
    }
    return id;
  }

  override rowsMapping(rows: Row[]) {
    // [custom] sub-items: rows in tree order (folded sub-items left out)
    if (this.subItemsActive$.value) {
      return this.subItemTree$.value.order;
    }
    return this.sortManager.sort(super.rowsMapping(rows));
  }

  // ---------------------------------------------------------------------
  // [custom] Sub-items (Notion-style): a row can be nested under another
  // row. The parent of each row is stored by the data source; this view
  // shows the rows as a tree when the view's "Sub-items" switch is on.
  // ---------------------------------------------------------------------

  get subItemsSupported() {
    return this.dataSource.subItemsSupported;
  }

  /** The view's "Sub-items" switch (table ⋯ menu). */
  subItems$ = computed(
    () => this.dataSource.subItemsSupported && !!this.data$.value?.subItems
  );

  /** Tree shown right now (not while the table is grouped). */
  subItemsActive$ = computed(
    () => this.subItems$.value && !this.groupTrait.property$.value
  );

  subItemsSet(on: boolean) {
    this.dataUpdate(() => ({ subItems: on }));
  }

  /** Valid parents only: the parent exists and there is no loop. */
  subItemParents$ = computed(() => {
    const raw = this.dataSource.rowParents$.value;
    const exists = new Set(this.dataSource.rows$.value);
    const result = new Map<string, string>();
    for (const [rowId, parentId] of Object.entries(raw)) {
      if (!exists.has(rowId) || !exists.has(parentId)) continue;
      let cursor: string | undefined = parentId;
      const seen = new Set([rowId]);
      let loop = false;
      while (cursor) {
        if (seen.has(cursor)) {
          loop = true;
          break;
        }
        seen.add(cursor);
        cursor = exists.has(raw[cursor] ?? '') ? raw[cursor] : undefined;
      }
      if (!loop) result.set(rowId, parentId);
    }
    return result;
  });

  /** All sub-items of each row (ignores filters), in row order. */
  subItemChildren$ = computed(() => {
    const parents = this.subItemParents$.value;
    const children = new Map<string, string[]>();
    for (const rowId of this.dataSource.rows$.value) {
      const parentId = parents.get(rowId);
      if (!parentId) continue;
      const list = children.get(parentId);
      if (list) list.push(rowId);
      else children.set(parentId, [rowId]);
    }
    return children;
  });

  subItemParent(rowId: string) {
    return this.subItemParents$.value.get(rowId);
  }

  /** rowId is parentId or one of its sub-items (at any depth). */
  isSubItemOf(rowId: string, parentId: string) {
    let cursor: string | undefined = rowId;
    while (cursor) {
      if (cursor === parentId) return true;
      cursor = this.subItemParents$.value.get(cursor);
    }
    return false;
  }

  /** Folded rows, remembered per view in this browser. */
  private readonly subItemCollapsedKey = `affine:custom:sub-items-folded:${this.id}`;

  subItemCollapsed$ = signal<Set<string>>(this.loadSubItemCollapsed());

  private loadSubItemCollapsed() {
    try {
      const raw = localStorage.getItem(
        `affine:custom:sub-items-folded:${this.id}`
      );
      return new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set<string>();
    }
  }

  subItemToggle(rowId: string, collapsed?: boolean) {
    const next = new Set(this.subItemCollapsed$.value);
    const fold = collapsed ?? !next.has(rowId);
    if (fold) next.add(rowId);
    else next.delete(rowId);
    this.subItemCollapsed$.value = next;
    try {
      localStorage.setItem(this.subItemCollapsedKey, JSON.stringify([...next]));
    } catch {
      // storage may be unavailable; folding still works for this visit
    }
  }

  /**
   * Rows in tree order. Sorting happens within each level; a row that
   * matches a filter/search also shows its parents.
   */
  subItemTree$ = computed(() => {
    const allRows = this.rowsRaw$.value;
    const matching = this.sortManager.sort(super.rowsMapping(allRows));
    const parents = this.subItemParents$.value;
    const shown = new Set(matching.map(row => row.rowId));
    for (const row of matching) {
      let parent = parents.get(row.rowId);
      while (parent && !shown.has(parent)) {
        shown.add(parent);
        parent = parents.get(parent);
      }
    }
    const ordered =
      shown.size === matching.length
        ? matching
        : this.sortManager.sort(allRows.filter(row => shown.has(row.rowId)));
    const children = new Map<string, Row[]>();
    const roots: Row[] = [];
    for (const row of ordered) {
      const parent = parents.get(row.rowId);
      if (parent && shown.has(parent)) {
        const list = children.get(parent);
        if (list) list.push(row);
        else children.set(parent, [row]);
      } else {
        roots.push(row);
      }
    }
    const collapsed = this.subItemCollapsed$.value;
    const order: Row[] = [];
    const depth = new Map<string, number>();
    const visit = (row: Row, level: number) => {
      order.push(row);
      depth.set(row.rowId, level);
      if (collapsed.has(row.rowId)) return;
      for (const child of children.get(row.rowId) ?? []) {
        visit(child, level + 1);
      }
    };
    roots.forEach(row => visit(row, 0));
    return { order, depth, children };
  });

  /** Indent level of a row in the tree (0 when sub-items are off). */
  subItemDepth(rowId: string) {
    if (!this.subItemsActive$.value) return 0;
    return this.subItemTree$.value.depth.get(rowId) ?? 0;
  }

  /** "done / total" of a row's direct sub-items (first checkbox column). */
  subItemProgress(rowId: string) {
    const children = this.subItemChildren$.value.get(rowId) ?? [];
    if (!children.length) return undefined;
    const checkbox = this.propertiesRaw$.value.find(
      property => property.type$.value === 'checkbox'
    );
    if (!checkbox) return { done: undefined, total: children.length };
    const done = children.filter(
      id => this.cellGetOrCreate(id, checkbox.id).jsonValue$.value === true
    ).length;
    return { done, total: children.length };
  }

  /** Move a row under another row (or to the top level with null). */
  subItemSetParent(rowId: string, parentId: string | null) {
    if (parentId && this.isSubItemOf(parentId, rowId)) return false;
    this.dataSource.rowParentSet(rowId, parentId);
    if (parentId) this.subItemToggle(parentId, false);
    return true;
  }

  /** Where a new / moved sub-item goes: after the parent's last sub-item. */
  subItemInsertPosition(parentId: string): { id: string; before: boolean } {
    const children = this.subItemChildren$.value.get(parentId) ?? [];
    const last = children[children.length - 1];
    return { id: last ?? parentId, before: false };
  }

  /** Add a new row as the last sub-item of parentId. */
  subItemAdd(parentId: string) {
    const position = this.subItemInsertPosition(parentId);
    const id = this.rowAdd(position);
    if (id) this.subItemSetParent(id, parentId);
    return id;
  }

  readonly computedProperties$: ReadonlySignal<TableColumnData[]> = computed(
    () => {
      return this.propertiesRaw$.value.map(property => {
        return {
          id: property.id,
          hide: property.hide$.value,
          width: property.width$.value,
          statCalcType: property.statCalcOp$.value,
        };
      });
    }
  );

  private materializeColumns() {
    const data = this.data$.value;
    if (!data) {
      return;
    }

    const nextColumns = materializeTableColumns(
      data.columns,
      this.dataSource.properties$.value,
      id => this.propertyGetOrCreate(id).width$.value
    );
    if (nextColumns === data.columns) {
      return;
    }

    this.dataUpdate(() => ({ columns: nextColumns }));
  }

  constructor(viewManager: ViewManager, viewId: string) {
    super(viewManager, viewId);
    // Materialize view columns on view activation so newly added properties
    // can participate in hide/order operations in table.
    queueMicrotask(() => {
      this.materializeColumns();
    });
  }
}

type TableColumnData = TableViewData['columns'][number];

export class TableProperty extends PropertyBase {
  override hideSet(hide: boolean): void {
    this.viewDataUpdate(data => {
      return {
        ...data,
        hide,
      };
    });
  }
  override move(position: InsertToPosition): void {
    this.tableView.dataUpdate(() => {
      const columnIndex = this.tableView.computedProperties$.value.findIndex(
        v => v.id === this.id
      );
      if (columnIndex < 0) {
        return {};
      }
      const columns = [...this.tableView.computedProperties$.value];
      const [column] = columns.splice(columnIndex, 1);
      if (!column) return {};
      const index = insertPositionToIndex(position, columns);
      columns.splice(index, 0, column);
      return {
        columns,
      };
    });
  }

  hide$ = computed(() => {
    const hideFromViewData = this.viewData$.value?.hide;
    if (hideFromViewData != null) {
      return hideFromViewData;
    }
    const defaultShow = this.meta$.value?.config.fixed?.defaultShow;
    if (defaultShow != null) {
      return !defaultShow;
    }
    return false;
  });

  statCalcOp$ = computed(() => {
    return this.viewData$.value?.statCalcType;
  });

  width$: ReadonlySignal<number> = computed(() => {
    const column = this.viewData$.value;
    if (column?.width != null) {
      return column.width;
    }
    const type = this.type$.value;
    if (type === 'title') {
      return 260;
    }
    return DEFAULT_COLUMN_WIDTH;
  });

  get minWidth() {
    return this.meta$.value?.config.minWidth ?? DEFAULT_COLUMN_MIN_WIDTH;
  }

  constructor(
    private readonly tableView: TableSingleView,
    columnId: string
  ) {
    super(tableView as SingleView, columnId);
  }

  viewDataUpdate(
    updater: (viewData: TableColumnData) => Partial<TableColumnData>
  ): void {
    this.tableView.dataUpdate(data => {
      return {
        ...data,
        columns: this.tableView.computedProperties$.value.map(v =>
          v.id === this.id ? { ...v, ...updater(v) } : v
        ),
      };
    });
  }

  viewData$ = computed(() => {
    return this.tableView.data$.value?.columns.find(v => v.id === this.id);
  });

  updateStatCalcOp(type?: string): void {
    this.viewDataUpdate(data => {
      return {
        ...data,
        statCalcType: type,
      };
    });
  }

  updateWidth(width: number): void {
    this.viewDataUpdate(data => {
      return {
        ...data,
        width,
      };
    });
  }
}
export class TableRow extends RowBase {
  override move(
    position: InsertToPosition,
    fromGroup?: string,
    toGroup?: string
  ): void {
    if (toGroup == null) {
      super.move(position);
      return;
    }
    this.tableView.groupTrait.moveCardTo(
      this.rowId,
      fromGroup,
      toGroup,
      position
    );
  }
  constructor(
    readonly tableView: TableSingleView,
    rowId: string
  ) {
    super(tableView, rowId);
  }
}
