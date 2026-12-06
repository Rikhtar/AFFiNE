// [custom] Copy pages together with every page linked inside them (and the
// pages linked inside those, and so on). Links inside the copies are changed
// to point at the copies, so the new pages share nothing with the originals.
import type { DocsService } from '@affine/core/modules/doc';
import type { AffineTextAttributes } from '@blocksuite/affine/shared/types';
import type { BlockModel, Store, Text } from '@blocksuite/affine/store';

/** Blocks that show another page (card / embedded page). */
const PAGE_BLOCK_FLAVOURS = new Set([
  'affine:embed-linked-doc',
  'affine:embed-synced-doc',
]);

/** Safety limit so a huge web of links can't create thousands of pages. */
const MAX_PAGES = 300;

type ReferenceAttr = NonNullable<AffineTextAttributes['reference']>;

type PageLink =
  | {
      kind: 'text';
      text: Text;
      index: number;
      length: number;
      reference: ReferenceAttr;
    }
  | { kind: 'block'; model: BlockModel; pageId: string };

const getText = (model: BlockModel): Text | undefined => {
  const text = (model.props as { text?: unknown }).text;
  return text && typeof (text as Text).toDelta === 'function'
    ? (text as Text)
    : undefined;
};

/** Every link to another page inside a page (text links, cards, embeds). */
const findPageLinks = (store: Store): PageLink[] => {
  const links: PageLink[] = [];
  for (const model of store.getAllModels()) {
    const text = getText(model);
    if (text) {
      let index = 0;
      for (const op of text.toDelta()) {
        const length = typeof op.insert === 'string' ? op.insert.length : 1;
        const reference = (op.attributes as AffineTextAttributes | undefined)
          ?.reference;
        if (reference?.pageId) {
          links.push({ kind: 'text', text, index, length, reference });
        }
        index += length;
      }
    }
    if (PAGE_BLOCK_FLAVOURS.has(model.flavour)) {
      const pageId = (model.props as { pageId?: string }).pageId;
      if (pageId) links.push({ kind: 'block', model, pageId });
    }
  }
  return links;
};

const linkPageId = (link: PageLink) =>
  link.kind === 'text' ? link.reference.pageId : link.pageId;

/** Open a page, wait until its content is loaded, run fn, close it. */
export const withLoadedDoc = async <T>(
  docsService: DocsService,
  docId: string,
  fn: (store: Store) => T | Promise<T>
): Promise<T> => {
  const { doc, release } = docsService.open(docId);
  try {
    const disposePriorityLoad = doc.addPriorityLoad(10);
    await doc.waitForSyncReady();
    disposePriorityLoad();
    return await fn(doc.blockSuiteDoc);
  } finally {
    release();
  }
};

const isUsablePage = (docsService: DocsService, docId: string) => {
  const record = docsService.list.doc$(docId).value;
  return !!record && !record.trash$.value;
};

/**
 * Copies the given pages and all pages linked inside them.
 * Returns a map: original page id -> id of its copy.
 */
export async function duplicateDocsDeep(
  docsService: DocsService,
  rootDocIds: string[]
): Promise<Map<string, string>> {
  const copies = new Map<string, string>();
  const queue = rootDocIds.filter(id => isUsablePage(docsService, id));

  // 1. Copy every reachable page (each page once, even if linked many times)
  while (queue.length && copies.size < MAX_PAGES) {
    const sourceId = queue.shift() as string;
    if (copies.has(sourceId)) continue;
    try {
      copies.set(sourceId, await docsService.duplicate(sourceId));
      const childIds = await withLoadedDoc(docsService, sourceId, store =>
        findPageLinks(store).map(linkPageId)
      );
      for (const childId of childIds) {
        if (!copies.has(childId) && isUsablePage(docsService, childId)) {
          queue.push(childId);
        }
      }
    } catch (error) {
      console.error('[custom duplicate] failed to copy page', sourceId, error);
    }
  }
  if (queue.some(id => !copies.has(id))) {
    console.warn(
      `[custom duplicate] stopped after ${MAX_PAGES} pages; remaining links point to the originals`
    );
  }

  // 2. Inside the copies, point links at the copied pages
  for (const copyId of copies.values()) {
    try {
      await withLoadedDoc(docsService, copyId, store => {
        store.transact(() => {
          for (const link of findPageLinks(store)) {
            const newPageId = copies.get(linkPageId(link));
            if (!newPageId) continue;
            if (link.kind === 'text') {
              // links to a block inside the old page can't be kept
              const { params: _params, ...rest } = link.reference;
              link.text.format(link.index, link.length, {
                reference: { ...rest, pageId: newPageId },
              });
            } else {
              store.updateBlock(link.model, { pageId: newPageId });
            }
          }
        });
      });
    } catch (error) {
      console.error('[custom duplicate] failed to relink page', copyId, error);
    }
  }

  return copies;
}
