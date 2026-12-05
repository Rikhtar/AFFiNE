// [custom] "Lucide" tab: ~2,300 icons from the free Lucide set.
// The library is loaded only when this tab is opened, and icons are added
// in batches while scrolling so the tab stays fast.
import { SearchIcon } from '@blocksuite/icons/rc';
import { cssVarV2 } from '@toeverything/theme/v2';
import {
  type KeyboardEvent,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { IconButton } from '../../../button';
import Input from '../../../input';
import { Scrollable } from '../../../scrollbar';
import { LucideIconRenderer } from '../../renderer/custom-icons';
import { colorList, IconColorPicker } from '../affine-icon/affine-icon-picker';
import * as pickerStyles from '../picker.css';

type LucideNodes = [string, Record<string, string | number>][];
type LucideIcons = Record<string, LucideNodes>;

const BATCH = 240;
const RECENT_KEY = 'recentLucideIcons';

/** "ArrowDownLeft" -> "arrow down left" */
const toWords = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase();

let cachedIcons: LucideIcons | null = null;
const loadLucide = async (): Promise<LucideIcons> => {
  if (cachedIcons) return cachedIcons;
  const mod = await import('lucide');
  cachedIcons = mod.icons as unknown as LucideIcons;
  return cachedIcons;
};

const useRecent = () => {
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    const saved = localStorage.getItem(RECENT_KEY);
    setRecent(saved ? saved.split(',') : []);
  }, []);
  const add = useCallback((name: string) => {
    setRecent(prev => {
      const next = [name, ...prev.filter(n => n !== name)].slice(0, 10);
      localStorage.setItem(RECENT_KEY, next.join(','));
      return next;
    });
  }, []);
  return { recent, add };
};

export const LucideIconPicker = ({
  onSelect,
}: {
  onSelect?: (name: string, color: string, nodes: LucideNodes) => void;
}) => {
  const [icons, setIcons] = useState<LucideIcons | null>(cachedIcons);
  const [failed, setFailed] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [color, setColor] = useState<string>(colorList[5]);
  const [visible, setVisible] = useState(BATCH);
  const [matches, setMatches] = useState<string[]>([]);
  const sentinel = useRef<HTMLDivElement>(null);
  const { recent, add: addRecent } = useRecent();

  useEffect(() => {
    if (icons) return;
    loadLucide()
      .then(setIcons)
      .catch(error => {
        console.error('[custom] failed to load Lucide icons', error);
        setFailed(true);
      });
  }, [icons]);

  const index = useMemo(
    () =>
      icons
        ? Object.keys(icons).map(name => ({ name, words: toWords(name) }))
        : [],
    [icons]
  );

  useEffect(() => {
    startTransition(() => {
      const search = keyword.trim().toLowerCase();
      setMatches(
        search
          ? index
              .filter(
                icon =>
                  icon.words.includes(search) ||
                  icon.name.toLowerCase().includes(search.replace(/\s+/g, ''))
              )
              .map(icon => icon.name)
          : index.map(icon => icon.name)
      );
      setVisible(BATCH);
    });
  }, [index, keyword]);

  // add the next batch when the bottom of the list scrolls into view
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        setVisible(v => v + BATCH);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [matches]);

  const select = useCallback(
    (name: string) => {
      const nodes = icons?.[name];
      if (!nodes) return;
      addRecent(name);
      onSelect?.(name, color, nodes);
    },
    [addRecent, color, icons, onSelect]
  );

  const onSearchKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
  }, []);

  const renderButton = (name: string) => {
    const nodes = icons?.[name];
    if (!nodes) return null;
    return (
      <IconButton
        size={24}
        style={{ padding: 4 }}
        key={name}
        title={toWords(name)}
        data-lucide-icon={name}
        icon={<LucideIconRenderer nodes={nodes} style={{ color }} />}
        onClick={() => select(name)}
      />
    );
  };

  return (
    <div className={pickerStyles.root}>
      <header className={pickerStyles.searchContainer}>
        <Input
          value={keyword}
          onChange={setKeyword}
          onKeyDown={onSearchKeyDown}
          className={pickerStyles.searchInput}
          preFix={
            <div style={{ marginLeft: 10, lineHeight: 0 }}>
              <SearchIcon
                style={{ color: cssVarV2.icon.primary, fontSize: 16 }}
              />
            </div>
          }
          placeholder="Search, e.g. house, car, money..."
        />
        <IconColorPicker color={color} onChange={setColor} />
      </header>

      <Scrollable.Root className={pickerStyles.iconScrollRoot}>
        <Scrollable.Viewport className={pickerStyles.scrollViewport}>
          {!icons ? (
            <div className={pickerStyles.groupName}>
              {failed ? 'Could not load icons' : 'Loading icons…'}
            </div>
          ) : (
            <>
              {recent.length && !keyword ? (
                <div className={pickerStyles.group}>
                  <div className={pickerStyles.groupName}>Recent</div>
                  <div className={pickerStyles.groupGrid}>
                    {recent.map(renderButton)}
                  </div>
                </div>
              ) : null}
              <div className={pickerStyles.group}>
                <div className={pickerStyles.groupName}>
                  {keyword
                    ? `${matches.length} found`
                    : `All icons (${matches.length})`}
                </div>
                <div className={pickerStyles.groupGrid}>
                  {matches.slice(0, visible).map(renderButton)}
                </div>
                {visible < matches.length ? (
                  <div ref={sentinel} style={{ height: 1 }} />
                ) : null}
              </div>
            </>
          )}
        </Scrollable.Viewport>
        <Scrollable.Scrollbar />
      </Scrollable.Root>
    </div>
  );
};
