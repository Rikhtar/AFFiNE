// [custom] "Inside page" — filter value (page picker) and the All docs label
// showing which page(s) a page is inside. See modules/page-inside.
import { MenuItem, MenuSeparator } from '@affine/component';
import type { FilterParams } from '@affine/core/modules/collection-rules';
import { type DocRecord, DocsService } from '@affine/core/modules/doc';
import { DocDisplayMetaService } from '@affine/core/modules/doc-display-meta';
import { HomePageService } from '@affine/core/modules/home-page';
import { PageInsideService } from '@affine/core/modules/page-inside';
import { SearchIcon } from '@blocksuite/icons/rc';
import { LiveData, useLiveData, useService } from '@toeverything/infra';
import { cssVarV2 } from '@toeverything/theme/v2';
import { useMemo, useState } from 'react';

import { StackProperty } from '../explorer/docs-view/stack-property';
import { FilterValueMenu } from '../filter/filter-value-menu';
import * as styles from './inside-page.css';

const MAX_RESULTS = 60;

const DocIcon = ({ id }: { id: string }) => {
  const docDisplayMetaService = useService(DocDisplayMetaService);
  const Icon = useLiveData(docDisplayMetaService.icon$(id));
  return <Icon />;
};

const DocTitle = ({ id }: { id: string }) => {
  const docDisplayMetaService = useService(DocDisplayMetaService);
  return useLiveData(docDisplayMetaService.title$(id));
};

const PagePickerItems = ({
  selectedId,
  onSelect,
}: {
  selectedId?: string;
  onSelect: (id: string) => void;
}) => {
  const docsService = useService(DocsService);
  const homePageService = useService(HomePageService);
  const homePageId = useLiveData(homePageService.homePageId$);
  const [query, setQuery] = useState('');

  const pages = useLiveData(
    useMemo(
      () =>
        LiveData.computed(get =>
          get(docsService.list.nonTrashDocsIds$).map(id => {
            const record = get(docsService.list.doc$(id));
            return { id, title: record ? get(record.title$) : '' };
          })
        ),
      [docsService]
    )
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = pages
      .filter(p => !q || (p.title || 'untitled').toLowerCase().includes(q))
      .sort((a, b) => {
        // home page first, then by name
        if (a.id === homePageId) return -1;
        if (b.id === homePageId) return 1;
        return (a.title || '~').localeCompare(b.title || '~');
      });
    return list.slice(0, MAX_RESULTS);
  }, [pages, query, homePageId]);

  return (
    <>
      <div className={styles.searchRow}>
        <SearchIcon className={styles.searchIcon} />
        <input
          className={styles.searchInput}
          placeholder="Search pages…"
          value={query}
          autoFocus
          data-testid="inside-page-search"
          onChange={e => setQuery(e.target.value)}
          // keep the menu from using typed letters to jump between items
          onKeyDown={e => e.stopPropagation()}
        />
      </div>
      <MenuSeparator />
      <div className={styles.results}>
        {results.length === 0 ? (
          <div className={styles.empty}>No pages found</div>
        ) : (
          results.map(page => (
            <MenuItem
              key={page.id}
              prefixIcon={<DocIcon id={page.id} />}
              selected={page.id === selectedId}
              onClick={() => onSelect(page.id)}
              data-testid="inside-page-option"
            >
              <span className={styles.itemTitle}>
                <DocTitle id={page.id} />
              </span>
              {page.id === homePageId ? (
                <span className={styles.homeHint}>home page</span>
              ) : null}
            </MenuItem>
          ))
        )}
      </div>
    </>
  );
};

export const InsidePageFilterValue = ({
  filter,
  isDraft,
  onDraftCompleted,
  onChange,
}: {
  filter: FilterParams;
  isDraft?: boolean;
  onDraftCompleted?: () => void;
  onChange?: (filter: FilterParams) => void;
}) => {
  const docsService = useService(DocsService);
  const selected = useLiveData(
    filter.value ? docsService.list.doc$(filter.value) : null
  );

  return (
    <FilterValueMenu
      isDraft={isDraft}
      onDraftCompleted={onDraftCompleted}
      contentOptions={{ className: styles.menu }}
      items={
        <PagePickerItems
          selectedId={filter.value}
          onSelect={id => onChange?.({ ...filter, value: id })}
        />
      }
    >
      <span className={styles.valueLabel} data-testid="inside-page-value">
        {selected ? (
          <>
            <span className={styles.valueIcon}>
              <DocIcon id={selected.id} />
            </span>
            <DocTitle id={selected.id} />
          </>
        ) : (
          <span style={{ color: cssVarV2('text/placeholder') }}>
            Choose a page
          </span>
        )}
      </span>
    </FilterValueMenu>
  );
};

/** Label in the All docs list: "in Home", "in Projects +2" … */
export const InsidePageDocListProperty = ({ doc }: { doc: DocRecord }) => {
  const pageInsideService = useService(PageInsideService);
  const parents = useLiveData(
    useMemo(
      () => pageInsideService.parentsOf$(doc.id),
      [pageInsideService, doc.id]
    )
  );

  const docsService = useService(DocsService);
  const parentNames = useLiveData(
    useMemo(
      () =>
        LiveData.computed(get =>
          parents.map(id => {
            const record = get(docsService.list.doc$(id));
            return (record && get(record.title$)) || 'Untitled';
          })
        ),
      [docsService, parents]
    )
  );

  if (parents.length === 0) return null;
  const [first, ...rest] = parents;

  return (
    <StackProperty icon={<DocIcon id={first} />}>
      <span
        data-testid="inside-page-label"
        title={`Inside: ${parentNames.join(', ')}`}
      >
        <span className={styles.labelPrefix}>in </span>
        <DocTitle id={first} />
        {rest.length > 0 ? (
          <span className={styles.labelMore}> +{rest.length}</span>
        ) : null}
      </span>
    </StackProperty>
  );
};
