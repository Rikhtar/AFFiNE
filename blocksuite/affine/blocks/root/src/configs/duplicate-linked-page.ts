// [custom] "Duplicate" on a line that links to a page makes a real copy of
// the page (including the pages inside it) and points the duplicated line at
// the copy. "Duplicate Link" keeps
// AFFiNE's original behaviour (a second link to the same page).
import { toast } from '@blocksuite/affine-components/toast';
import {
  duplicateSelectedModelsCommand,
  getSelectedBlocksCommand,
  getSelectedModelsCommand,
  getTextSelectionCommand,
} from '@blocksuite/affine-shared/commands';
import {
  DuplicateDocProvider,
  type ToolbarContext,
} from '@blocksuite/affine-shared/services';
import type { AffineTextAttributes } from '@blocksuite/affine-shared/types';
import { BlockSelection } from '@blocksuite/std';
import { type BlockModel, Slice, type Text } from '@blocksuite/store';

type ReferenceAttr = NonNullable<AffineTextAttributes['reference']>;

const getText = (model: BlockModel): Text | undefined => {
  const text = (model.props as { text?: unknown }).text;
  return text && typeof (text as Text).toDelta === 'function'
    ? (text as Text)
    : undefined;
};

/** Calls fn for every page link (inline reference) in the blocks and their children. */
const forEachPageReference = (
  models: BlockModel[],
  fn: (
    model: BlockModel,
    text: Text,
    index: number,
    length: number,
    reference: ReferenceAttr
  ) => void
) => {
  const visit = (model: BlockModel) => {
    const text = getText(model);
    if (text) {
      let index = 0;
      for (const op of text.toDelta()) {
        const length = typeof op.insert === 'string' ? op.insert.length : 1;
        const reference = (op.attributes as AffineTextAttributes | undefined)
          ?.reference;
        if (reference?.pageId) fn(model, text, index, length, reference);
        index += length;
      }
    }
    model.children.forEach(visit);
  };
  models.forEach(visit);
};

/** The blocks that "Duplicate" would copy, without changing the selection. */
const getModelsToDuplicate = (ctx: ToolbarContext): BlockModel[] => {
  const [, { selectedModels = [] }] = ctx.chain
    .pipe(getSelectedModelsCommand, {
      types: ['text', 'block', 'image'],
      mode: 'highest',
    })
    .run();
  return selectedModels;
};

/** True when the selected lines contain a link to a page. */
export const selectionHasPageLink = (ctx: ToolbarContext) => {
  if (!ctx.std.getOptional(DuplicateDocProvider)) return false;
  let found = false;
  forEachPageReference(getModelsToDuplicate(ctx), () => {
    found = true;
  });
  return found;
};

/** Text selection -> block selection, same as AFFiNE's original Duplicate. */
const selectWholeBlocks = (ctx: ToolbarContext) => {
  const { chain, selection } = ctx;
  const [ok, { selectedBlocks = [] }] = chain
    .pipe(getTextSelectionCommand)
    .pipe(getSelectedBlocksCommand, {
      types: ['text'],
      mode: 'highest',
    })
    .run();

  if (ok && selectedBlocks.length) {
    selection.setGroup(
      'note',
      selectedBlocks.map(block =>
        selection.create(BlockSelection, {
          blockId: block.model.id,
        })
      )
    );
  }
};

/** AFFiNE's original Duplicate: copies the lines, links keep pointing at the same pages. */
export const duplicateBlocksKeepingLinks = (ctx: ToolbarContext) => {
  ctx.store.captureSync();
  selectWholeBlocks(ctx);
  ctx.chain
    .pipe(getSelectedModelsCommand, {
      types: ['block', 'image'],
      mode: 'highest',
    })
    .pipe(duplicateSelectedModelsCommand)
    .run();
};

/** New Duplicate: copies the lines AND the linked pages. */
export const duplicateBlocksWithPages = (ctx: ToolbarContext) => {
  const { std, store } = ctx;
  const duplicateService = std.getOptional(DuplicateDocProvider);
  if (!duplicateService) {
    duplicateBlocksKeepingLinks(ctx);
    return;
  }

  store.captureSync();
  selectWholeBlocks(ctx);

  const [, { selectedModels = [] }] = ctx.chain
    .pipe(getSelectedModelsCommand, {
      types: ['block', 'image'],
      mode: 'highest',
    })
    .run();
  if (!selectedModels.length) return;

  const last = selectedModels[selectedModels.length - 1];
  const parent = store.getParent(last.id);
  if (!parent) return;
  const index = parent.children.findIndex(child => child.id === last.id) + 1;
  const existingIds = new Set(parent.children.map(child => child.id));

  // Page ids to copy (each page only once, even if linked several times)
  const pageIds = new Set<string>();
  forEachPageReference(selectedModels, (_m, _t, _i, _l, reference) => {
    pageIds.add(reference.pageId);
  });

  (async () => {
    // 1. Copy the lines below the selection (same as the original Duplicate)
    const slice = Slice.fromModels(store, selectedModels);
    await std.clipboard.duplicateSlice(slice, store, parent.id, index);
    const newBlocks = parent.children.filter(
      child => !existingIds.has(child.id)
    );

    // 2. Copy every linked page (and the pages inside them)
    const copies = await duplicateService.duplicateDocs([...pageIds]);
    const failed = [...pageIds].filter(id => !copies.has(id)).length;

    // 3. Point the copied lines at the copied pages
    store.transact(() => {
      forEachPageReference(newBlocks, (_m, text, i, length, reference) => {
        const newPageId = copies.get(reference.pageId);
        if (!newPageId) return;
        // block/element links point into the old page, so drop them
        const { params: _params, ...rest } = reference;
        text.format(i, length, {
          reference: { ...rest, pageId: newPageId },
        });
      });
    });

    if (failed) {
      toast(
        std.host,
        `Could not copy ${failed} linked page(s); those lines still link to the original.`
      );
    }
  })().catch(error => {
    console.error('[custom duplicate] failed', error);
    toast(std.host, 'Duplicate failed');
  });
};
