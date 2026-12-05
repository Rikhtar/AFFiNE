// [custom] Lets the editor ask the app to make a real copy of a page.
// Used by the "Duplicate" toolbar action so that duplicating a line that
// links to a page also copies the page (instead of only the link).
import { createIdentifier } from '@blocksuite/global/di';
import type { ExtensionType } from '@blocksuite/store';

export interface DuplicateDocService {
  /**
   * Copy the pages (and the pages linked inside them).
   * Returns a map: original page id -> id of its copy.
   */
  duplicateDocs: (docIds: string[]) => Promise<Map<string, string>>;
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
