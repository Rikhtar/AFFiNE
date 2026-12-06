// [custom] Lets the editor ask the app to make a real copy of a page.
// Used by the "Duplicate" toolbar action so that duplicating a line that
// links to a page also copies the page (instead of only the link).
import { createIdentifier } from '@blocksuite/global/di';
import type { ExtensionType, Store } from '@blocksuite/store';

export interface DuplicateDocService {
  /**
   * Copy the pages (and the pages linked inside them).
   * Returns a map: original page id -> id of its copy.
   */
  duplicateDocs: (docIds: string[]) => Promise<Map<string, string>>;
  /**
   * [custom] Open another page, wait until its content is loaded and run `fn`
   * with its store (used to move blocks into a page by drag & drop).
   * Rejects if the page can't be edited (e.g. it is locked).
   */
  withDocStore?: <T>(
    docId: string,
    fn: (store: Store) => T | Promise<T>
  ) => Promise<T>;
}

export const DuplicateDocProvider = createIdentifier<DuplicateDocService>(
  'DuplicateDocService'
);

export function DuplicateDocExtension(
  service: DuplicateDocService
): ExtensionType {
  return {
    setup: di => {
      di.addImpl(DuplicateDocProvider, service);
    },
  };
}
