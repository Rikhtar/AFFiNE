// [custom] "Home page": a page you choose that opens when you open AFFiNE
// (instead of "All docs"). Saved per workspace in your user settings, which
// sync through the server, so it works on every browser/device.
import type { Framework } from '@toeverything/infra';
import { LiveData, Service } from '@toeverything/infra';

import { WorkspaceDBService } from '../db';
import { DocsService } from '../doc';
import { WorkspaceScope } from '../workspace';

const SETTINGS_KEY = 'custom:homePage';

type HomePageSetting = { docId?: string };

export class HomePageService extends Service {
  constructor(
    private readonly dbService: WorkspaceDBService,
    private readonly docsService: DocsService
  ) {
    super();
  }

  /** True while the settings are still loading from storage / server. */
  readonly isLoading$ = this.dbService.userdataDB$
    .map(db => LiveData.from(db.settings.isLoading$, false))
    .flat();

  private readonly savedDocId$ = this.dbService.userdataDB$
    .map(db => LiveData.from(db.settings.find$({ key: SETTINGS_KEY }), []))
    .flat()
    .map(rows => (rows?.[0]?.value as HomePageSetting | undefined)?.docId);

  /** The chosen page id, if it still exists and is not in the trash. */
  readonly homePageId$ = LiveData.computed(get => {
    const docId = get(this.savedDocId$);
    if (!docId) return undefined;
    const record = get(this.docsService.list.doc$(docId));
    if (!record || get(record.trash$)) return undefined;
    return docId;
  });

  /**
   * Work out which page to open on start. Waits until the workspace's
   * settings and page list have loaded (right after switching workspace
   * they are still loading), with a time limit so it never hangs.
   */
  async resolveHomePage(signal: AbortSignal): Promise<string | undefined> {
    const timeout = AbortSignal.any([signal, AbortSignal.timeout(8000)]);
    const wait = <T>(p: Promise<T>) => p.catch(() => undefined);

    // 1. settings loaded (isLoading$ is briefly false before loading starts,
    //    so also wait for the settings storage to report "ready")
    await wait(this.isLoading$.waitFor(loading => !loading, timeout));
    let docId = this.savedDocId$.value;
    if (!docId) {
      await wait(this.isReady$.waitFor(ready => ready, timeout));
      docId = this.savedDocId$.value;
    }
    if (!docId || signal.aborted) return undefined;

    // 2. the page must exist and not be in the trash
    const list = this.docsService.list;
    await wait(list.doc$(docId).waitFor(record => !!record, timeout));
    const record = list.doc$(docId).value;
    if (!record || record.trash$.value) return undefined;
    return docId;
  }

  private readonly isReady$ = this.dbService.userdataDB$
    .map(db => LiveData.from(db.settings.isReady$, false))
    .flat();

  setHomePage(docId: string | undefined) {
    this.dbService.userdataDB$.value.settings.create({
      key: SETTINGS_KEY,
      value: { docId } satisfies HomePageSetting,
    });
  }
}

export const configureHomePageModule = (framework: Framework) => {
  framework
    .scope(WorkspaceScope)
    .service(HomePageService, [WorkspaceDBService, DocsService]);
};
