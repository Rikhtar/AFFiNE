// [custom] Helpers for "a line that is a page" (Notion-style page lines):
// a page card, or a text line containing nothing but one page link.
import type { BlockModel } from '@blocksuite/store';

type DeltaOp = {
  insert?: unknown;
  attributes?: { reference?: { pageId?: string } };
};

const PAGE_CARD_FLAVOURS = new Set([
  'affine:embed-linked-doc',
  'affine:embed-synced-doc',
]);

const deltaOf = (model: BlockModel): DeltaOp[] | undefined =>
  (
    model.props as { text?: { toDelta?: () => DeltaOp[] } } | undefined
  )?.text?.toDelta?.();

/** Page id if this block is a page card or a line with only one page link. */
export function linkOnlyPageId(model: BlockModel): string | null {
  const props = model.props as { pageId?: string };
  if (PAGE_CARD_FLAVOURS.has(model.flavour)) return props.pageId ?? null;
  const delta = deltaOf(model);
  if (!delta?.length) return null;
  let pageId: string | null = null;
  for (const op of delta) {
    const ref = op.attributes?.reference?.pageId;
    if (ref) {
      if (pageId && pageId !== ref) return null;
      pageId = ref;
    } else if (typeof op.insert !== 'string' || op.insert.trim()) {
      return null;
    }
  }
  return pageId;
}

/** Does this block link to the page anywhere (card or inline link)? */
export function blockReferencesPage(model: BlockModel, pageId: string) {
  const props = model.props as { pageId?: string };
  if (model.flavour.startsWith('affine:embed') && props.pageId === pageId) {
    return true;
  }
  return !!deltaOf(model)?.some(
    op => op.attributes?.reference?.pageId === pageId
  );
}

// Pages whose link line was just moved to another page by drag & drop —
// removing the line from the old page must not send them to the Trash.
const movedPages = new Map<string, number>();

export function markPageLinksMoved(pageIds: Iterable<string>) {
  const until = Date.now() + 15_000;
  for (const id of pageIds) movedPages.set(id, until);
}

export function wasPageLinkMoved(pageId: string) {
  const until = movedPages.get(pageId);
  if (!until) return false;
  if (until < Date.now()) {
    movedPages.delete(pageId);
    return false;
  }
  return true;
}
