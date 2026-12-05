// [custom] Page lock: a locked page opens read-only. "Unlock" allows editing
// only while the page is open; leaving the page locks it again.
// The lock is stored on the page (doc properties, synced via the server),
// so it applies on every device and for everyone in the workspace.
import type { Framework } from '@toeverything/infra';
import { LiveData, Service } from '@toeverything/infra';

import { WorkspaceDBService } from '../db';
import { WorkspaceScope } from '../workspace';

export class PageLockService extends Service {
  constructor(private readonly dbService: WorkspaceDBService) {
    super();
  }

  /** Pages unlocked for the current visit (not saved anywhere). */
  private readonly unlockedForNow$ = new LiveData<ReadonlySet<string>>(
    new Set()
  );

  private readonly lockedCache = new Map<string, LiveData<boolean>>();

  /** Is the page locked? */
  locked$(docId: string): LiveData<boolean> {
    let locked$ = this.lockedCache.get(docId);
    if (!locked$) {
      locked$ = LiveData.from(
        this.dbService.db.docProperties.get$(docId),
        null
      ).map(props => !!props?.customLocked);
      this.lockedCache.set(docId, locked$);
    }
    return locked$;
  }

  /** Locked and not unlocked for now: editing is blocked. */
  editBlocked$(docId: string): LiveData<boolean> {
    const locked$ = this.locked$(docId);
    return LiveData.computed(
      get => get(locked$) && !get(this.unlockedForNow$).has(docId)
    );
  }

  isUnlockedForNow$(docId: string) {
    return this.unlockedForNow$.map(set => set.has(docId));
  }

  /** Turn the lock on or off for a page. */
  setLocked(docId: string, locked: boolean) {
    this.dbService.db.docProperties.create({ id: docId, customLocked: locked });
    // locking takes effect right away, even if it was unlocked for now
    this.relock(docId);
  }

  /** Allow editing until the page is left. */
  unlockForNow(docId: string) {
    const next = new Set(this.unlockedForNow$.value);
    next.add(docId);
    this.unlockedForNow$.next(next);
  }

  /** Back to read-only (called when the page is left). */
  relock(docId: string) {
    if (!this.unlockedForNow$.value.has(docId)) return;
    const next = new Set(this.unlockedForNow$.value);
    next.delete(docId);
    this.unlockedForNow$.next(next);
  }
}

export const configurePageLockModule = (framework: Framework) => {
  framework
    .scope(WorkspaceScope)
    .service(PageLockService, [WorkspaceDBService]);
};
