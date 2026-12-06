// [custom] "Inside page is / is not <page>" — see modules/page-inside.
// No longer offered in the filter menu; kept so a collection saved with it
// in build -12 keeps working.
import type { DocsService } from '@affine/core/modules/doc';
import {
  collectInsidePages,
  type PageInsideService,
} from '@affine/core/modules/page-inside';
import { Service } from '@toeverything/infra';
import { combineLatest, map, type Observable } from 'rxjs';

import type { FilterProvider } from '../../provider';
import type { FilterParams } from '../../types';

export class InsidePageFilterProvider
  extends Service
  implements FilterProvider
{
  constructor(
    private readonly pageInsideService: PageInsideService,
    private readonly docsService: DocsService
  ) {
    super();
  }

  filter$(params: FilterParams): Observable<Set<string>> {
    const rootId = params.value;
    return combineLatest([
      this.pageInsideService.links$,
      this.docsService.allDocIds$(),
      this.docsService.allTrashDocIds$(),
    ]).pipe(
      map(([links, allDocIds, trashIds]) => {
        // no page picked yet: don't hide anything
        if (!rootId) return new Set(allDocIds);
        const trash = new Set(trashIds);
        const inside = collectInsidePages(rootId, links, id => trash.has(id));
        if (params.method === 'is') return inside;
        if (params.method === 'is-not') {
          return new Set(
            allDocIds.filter(id => id !== rootId && !inside.has(id))
          );
        }
        throw new Error(`Unsupported method: ${params.method}`);
      })
    );
  }
}
