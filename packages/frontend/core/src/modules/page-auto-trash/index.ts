// [custom] Notion-style: deleting the line (or card) that is a page also
// deletes that page — it goes to the Trash, so it disappears from All docs.
//
// A page is only trashed when, a moment after its line was removed:
// - this page has no link to it any more (cut & paste is fine),
// - no other page links to it (shared pages are kept),
// - it was not just moved to another page by drag & drop,
// - it is not the workspace's home page.
// Pages that are only inside it (at any depth) go to the Trash with it.
// "Undo" in the message, or Ctrl+Z bringing the line back, restores them.
import { notify } from '@affine/component';
import {
  blockReferencesPage,
  linkOnlyPageId,
  wasPageLinkMoved,
} from '@blocksuite/affine/shared/utils';
import { type Store, Text } from '@blocksuite/affine/store';
import type { Framework } from '@toeverything/infra';
import { Service } from '@toeverything/infra';
import { firstValueFrom, timeout } from 'rxjs';

import { DocsService } from '../doc';
import { DocsSearchService } from '../docs-search';
import { HomePageService } from '../home-page';
import { collectInsidePages } from '../page-inside';
import { WorkspaceScope } from '../workspace';

const CHECK_DELAY = 1500;

export class PageAutoTrashService extends Service {
  constructor(
    private readonly docsService: DocsService,
    private readonly docsSearchService: DocsSearchService,
    private readonly homePageService: HomePageService
  ) {
    super();
  }

  /** page id -> every page trashed together with it */
  private readonly trashedGroups = new Map<string, string[]>();
  /** page id -> where its line was (to put it back on Undo) */
  private readonly lastPlace = new Map<
    string,
    { store: Store; parentId: string; afterId: string | null }
  >();
  private readonly pending = new Map<string, ReturnType<typeof setTimeout>>();

  /** Watch an open page's editor store. Returns a function to stop. */
  watchStore(store: Store): () => void {
    // block id -> page id + where the line is
    const linkOf = new Map<
      string,
      { pageId: string; parentId: string; afterId: string | null }
    >();
    const placeOf = (id: string) => {
      const model = store.getModelById(id);
      const parent = model && store.getParent(model);
      if (!model || !parent) return null;
      const index = parent.children.indexOf(model);
      return {
        parentId: parent.id,
        afterId: index > 0 ? parent.children[index - 1].id : null,
      };
    };
    const track = (id: string, pageId: string | null) => {
      if (!pageId) {
        linkOf.delete(id);
        return;
      }
      const place = placeOf(id);
      if (place) linkOf.set(id, { pageId, ...place });
    };
    const remember = () => {
      for (const model of store.getAllModels()) {
        track(model.id, linkOnlyPageId(model));
      }
    };
    remember();

    const subs = [
      store.slots.rootAdded.subscribe(remember),
      store.slots.blockUpdated.subscribe(event => {
        if (event.type === 'delete') {
          const old = linkOf.get(event.id);
          linkOf.delete(event.id);
          if (old && event.isLocal) {
            this.lastPlace.set(old.pageId, {
              store,
              parentId: old.parentId,
              afterId: old.afterId,
            });
            this.schedule(store, old.pageId);
          }
          return;
        }
        const model = store.getModelById(event.id);
        if (!model) return;
        const now = linkOnlyPageId(model);
        const old = linkOf.get(event.id);
        track(event.id, now);
        if (!event.isLocal) return;
        // the line's page link was removed (e.g. Backspace on the link)
        if (
          old &&
          old.pageId !== now &&
          !blockReferencesPage(model, old.pageId)
        ) {
          this.lastPlace.set(old.pageId, {
            store,
            parentId: old.parentId,
            afterId: event.id,
          });
          this.schedule(store, old.pageId);
        }
        // a page line came back (Ctrl+Z / paste): restore its page
        if (now && now !== old?.pageId) this.restore(now);
      }),
    ];
    return () => subs.forEach(sub => sub.unsubscribe());
  }

  private schedule(store: Store, pageId: string) {
    const key = `${store.id}:${pageId}`;
    clearTimeout(this.pending.get(key));
    this.pending.set(
      key,
      setTimeout(() => {
        this.pending.delete(key);
        this.check(store, pageId).catch(error => {
          // when in doubt, never trash
          console.error('[page-auto-trash]', error);
        });
      }, CHECK_DELAY)
    );
  }

  private async check(store: Store, pageId: string) {
    if (store.readonly) return;
    // still linked from this page (cut & paste, other line, …)
    if (store.getAllModels().some(m => blockReferencesPage(m, pageId))) {
      return;
    }
    if (wasPageLinkMoved(pageId)) return;
    if (pageId === this.homePageService.homePageId$.value) return;
    const record = this.docsService.list.doc$(pageId).value;
    if (!record || record.trash$.value) return;

    // fresh list of all page links from the search index (throws = keep)
    const links = await firstValueFrom(
      this.docsSearchService.watchAllRefs().pipe(timeout(10_000))
    );
    // the line may have come back while we were waiting
    if (store.getAllModels().some(m => blockReferencesPage(m, pageId))) {
      return;
    }
    if (record.trash$.value) return;
    const parents = parentsOf(links);
    if (this.otherParents(parents, pageId, new Set([store.id])).length) return;

    // the page and the pages only inside it
    const group = this.exclusiveSubtree(links, parents, pageId, store.id);
    for (const id of group) {
      this.docsService.list.doc$(id).value?.moveToTrash();
    }
    this.trashedGroups.set(pageId, group);

    const title = record.title$.value || 'Untitled';
    const others = group.length - 1;
    notify(
      {
        title: `“${title}” moved to Trash`,
        message:
          others > 0
            ? `Together with ${others} page${others > 1 ? 's' : ''} inside it.`
            : 'You can restore it from the Trash.',
        actions: [
          {
            key: 'undo',
            label: 'Undo',
            onClick: () => {
              this.restore(pageId);
              this.putLineBack(pageId);
            },
          },
        ],
      },
      { duration: 8000 }
    );
  }

  /** Pages (not trashed, not in `exclude`) that link to `pageId`. */
  private otherParents(
    allParents: Map<string, string[]>,
    pageId: string,
    exclude: Set<string>
  ) {
    const parents = allParents.get(pageId) ?? [];
    return parents.filter(id => {
      if (exclude.has(id)) return false;
      const record = this.docsService.list.doc$(id).value;
      return !!record && !record.trash$.value;
    });
  }

  /** `pageId` + pages inside it that nothing outside that group links to. */
  private exclusiveSubtree(
    links: Map<string, Set<string>>,
    parents: Map<string, string[]>,
    pageId: string,
    fromPageId: string
  ) {
    const homeId = this.homePageService.homePageId$.value;
    const inside = collectInsidePages(pageId, links);
    const group = new Set([pageId, ...inside]);
    group.delete(fromPageId);
    if (homeId && homeId !== pageId) group.delete(homeId);
    // drop pages that are also linked from outside the group, until stable
    let changed = true;
    while (changed) {
      changed = false;
      for (const id of group) {
        if (id === pageId) continue;
        const outside = this.otherParents(parents, id, group);
        if (outside.length) {
          group.delete(id);
          changed = true;
        }
      }
    }
    return [...group];
  }

  /** Undo: add the page's link line back where it was. */
  private putLineBack(pageId: string) {
    const place = this.lastPlace.get(pageId);
    this.lastPlace.delete(pageId);
    if (!place) return;
    const { store } = place;
    if (store.readonly) return;
    if (store.getAllModels().some(m => blockReferencesPage(m, pageId))) return;
    const parent =
      store.getModelById(place.parentId) ??
      store.getModelsByFlavour('affine:note')[0];
    if (!parent) return;
    const after = place.afterId ? store.getModelById(place.afterId) : null;
    const index =
      after && parent.children.includes(after)
        ? parent.children.indexOf(after) + 1
        : place.afterId
          ? parent.children.length
          : 0;
    const linkDelta = [
      {
        insert: ' ',
        attributes: { reference: { type: 'LinkedPage', pageId } },
      },
    ];
    const text = new Text(
      linkDelta as unknown as ConstructorParameters<typeof Text>[0]
    );
    store.addBlock('affine:paragraph', { text }, parent, index);
  }

  /** Bring back a page trashed by this service (and its group). */
  restore(pageId: string) {
    const group = this.trashedGroups.get(pageId);
    if (!group) return;
    this.trashedGroups.delete(pageId);
    for (const id of group) {
      this.docsService.list.doc$(id).value?.restoreFromTrash();
    }
  }
}

function parentsOf(links: Map<string, Set<string>>) {
  const parents = new Map<string, string[]>();
  for (const [source, targets] of links) {
    for (const target of targets) {
      const list = parents.get(target);
      if (list) list.push(source);
      else parents.set(target, [source]);
    }
  }
  return parents;
}

export function configurePageAutoTrashModule(framework: Framework) {
  framework
    .scope(WorkspaceScope)
    .service(PageAutoTrashService, [
      DocsService,
      DocsSearchService,
      HomePageService,
    ]);
}
