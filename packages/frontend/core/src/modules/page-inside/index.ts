// [custom] "Inside page": in AFFiNE a page is "inside" another page when that
// page links to it (inline link, page card or embedded page) — the same rule
// the sidebar uses when you expand a page. This service keeps a map of all
// links so All docs can filter by it and show where each page lives.
import type { Framework } from '@toeverything/infra';
import { LiveData, Service } from '@toeverything/infra';

import { DocsService } from '../doc';
import { DocsSearchService } from '../docs-search';
import { WorkspaceScope } from '../workspace';

export class PageInsideService extends Service {
  constructor(
    private readonly docsSearchService: DocsSearchService,
    private readonly docsService: DocsService
  ) {
    super();
  }

  /** source page id -> pages it links to */
  readonly links$ = LiveData.from(
    this.docsSearchService.watchAllRefs(),
    new Map<string, Set<string>>()
  );

  /** page id -> pages that link to it (its "parents") */
  readonly parents$ = this.links$.map(links => {
    const parents = new Map<string, string[]>();
    for (const [source, targets] of links) {
      for (const target of targets) {
        const list = parents.get(target);
        if (list) list.push(source);
        else parents.set(target, [source]);
      }
    }
    return parents;
  });

  /** Ids of pages directly containing `docId` that exist and aren't in the trash. */
  parentsOf$(docId: string) {
    return LiveData.computed(get => {
      const ids = get(this.parents$).get(docId) ?? [];
      return ids.filter(id => {
        const record = get(this.docsService.list.doc$(id));
        return !!record && !get(record.trash$);
      });
    });
  }
}

/**
 * All pages inside `rootId`, also pages inside those pages and so on
 * (not including `rootId` itself). Trashed pages don't pass anything on.
 */
export function collectInsidePages(
  rootId: string,
  links: Map<string, Set<string>>,
  isTrashed: (id: string) => boolean = () => false
): Set<string> {
  const found = new Set<string>();
  const queue = [rootId];
  while (queue.length) {
    const current = queue.shift() as string;
    for (const target of links.get(current) ?? []) {
      if (target === rootId || found.has(target)) continue;
      found.add(target);
      if (!isTrashed(target)) queue.push(target);
    }
  }
  return found;
}

export function configurePageInsideModule(framework: Framework) {
  framework
    .scope(WorkspaceScope)
    .service(PageInsideService, [DocsSearchService, DocsService]);
}
