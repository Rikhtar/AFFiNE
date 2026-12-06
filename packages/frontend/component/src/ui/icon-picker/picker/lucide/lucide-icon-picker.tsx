// [custom] "Lucide" tab: icons from the free Lucide set in three styles:
//  - Outline: Lucide itself (~2,350)
//  - Filled: filled-lucide (~2,000, community project, ISC)
//  - Duotone: lucide-extended-static (~1,400, community project, ISC)
// Each style is loaded only when it is chosen, and icons are added in
// batches while scrolling so the tab stays fast.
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
import { RadioGroup } from '../../../radio';
import { Scrollable } from '../../../scrollbar';
import { LucideIconRenderer } from '../../renderer/custom-icons';
import { colorList, IconColorPicker } from '../affine-icon/affine-icon-picker';
import * as pickerStyles from '../picker.css';

type LucideNodes = [string, Record<string, string | number>][];
type LucideIcons = Record<string, LucideNodes>;
export type LucideStyle = 'outline' | 'filled' | 'duotone';

const BATCH = 240;
const RECENT_KEY = 'recentLucideIcons';
const STYLE_KEY = 'lucideIconStyle';

const STYLES: Array<{ value: LucideStyle; label: string }> = [
  { value: 'outline', label: 'Outline' },
  { value: 'filled', label: 'Filled' },
  { value: 'duotone', label: 'Duotone' },
];

/** "ArrowDownLeft" -> "arrow down left" */
const toWords = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase();

/** Duotone icons come as SVG text: turn them into shape lists. */
const svgToNodes = (svgText: string): LucideNodes => {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  return Array.from(doc.documentElement.children).map(el => [
    el.tagName,
    Object.fromEntries(
      Array.from(el.attributes).map(attr => [attr.name, attr.value])
    ),
  ]);
};

const cache = new Map<LucideStyle, Promise<LucideIcons>>();
const loadStyle = (style: LucideStyle): Promise<LucideIcons> => {
  let pending = cache.get(style);
  if (!pending) {
    pending = (async () => {
      if (style === 'filled') {
        const mod = await import('filled-lucide');
        return mod.icons as unknown as LucideIcons;
      }
      if (style === 'duotone') {
        const mod: Record<string, unknown> =
          await import('./duotone-icons.gen');
        return Object.fromEntries(
          Object.entries(mod)
            .filter(([, svg]) => typeof svg === 'string')
            .map(([name, svg]) => [name, svgToNodes(svg as string)])
        );
      }
      const mod = await import('lucide');
      return mod.icons as unknown as LucideIcons;
    })();
    pending.catch(() => cache.delete(style));
    cache.set(style, pending);
  }
  return pending;
};

let cachedTags: Record<string, string> | null = null;
const loadTags = async () => {
  if (!cachedTags) {
    cachedTags = (await import('./lucide-tags.gen')).lucideTags;
  }
  return cachedTags;
};

const savedStyle = (): LucideStyle => {
  const saved = localStorage.getItem(STYLE_KEY);
  return saved === 'filled' || saved === 'duotone' ? saved : 'outline';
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
  keyword: sharedKeyword,
  onKeywordChange,
}: {
  onSelect?: (
    name: string,
    color: string,
    nodes: LucideNodes,
    style: LucideStyle
  ) => void;
  // [custom] search text shared by all tabs (set by IconPicker)
  keyword?: string;
  onKeywordChange?: (keyword: string) => void;
}) => {
  const [iconStyle, setIconStyle] = useState<LucideStyle>(savedStyle);
  const [icons, setIcons] = useState<LucideIcons | null>(null);
  const [tags, setTags] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const [localKeyword, setLocalKeyword] = useState('');
  const keyword = sharedKeyword ?? localKeyword;
  const setKeyword = onKeywordChange ?? setLocalKeyword;
  const [color, setColor] = useState<string>(colorList[5]);
  const [visible, setVisible] = useState(BATCH);
  const [matches, setMatches] = useState<string[]>([]);
  const sentinel = useRef<HTMLDivElement>(null);
  const { recent, add: addRecent } = useRecent();

  useEffect(() => {
    let cancelled = false;
    setIcons(null);
    setFailed(false);
    localStorage.setItem(STYLE_KEY, iconStyle);
    loadStyle(iconStyle)
      .then(loaded => !cancelled && setIcons(loaded))
      .catch(error => {
        console.error('[custom] failed to load Lucide icons', error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [iconStyle]);

  useEffect(() => {
    loadTags()
      .then(setTags)
      .catch(error => console.error('[custom] no icon keywords', error));
  }, []);

  const index = useMemo(
    () =>
      icons
        ? Object.keys(icons).map(name => ({
            name,
            nameWords: toWords(name),
            tagWords: (tags[name] ?? '').split(/\s+/).filter(Boolean),
          }))
        : [],
    [icons, tags]
  );

  useEffect(() => {
    startTransition(() => {
      const search = keyword.trim().toLowerCase();
      if (!search) {
        setMatches(index.map(icon => icon.name));
        setVisible(BATCH);
        return;
      }
      const compact = search.replace(/\s+/g, '');
      // best matches first: name, exact keyword, keyword start, anywhere
      const scored: Array<[number, string]> = [];
      for (const icon of index) {
        let score = -1;
        if (
          icon.nameWords.split(' ').some(w => w.startsWith(search)) ||
          icon.name.toLowerCase().startsWith(compact)
        ) {
          score = 0;
        } else if (icon.name.toLowerCase().includes(compact)) {
          score = 1;
        } else if (icon.tagWords.includes(search)) {
          // keywords listed first describe the icon best
          score = 2 + Math.min(icon.tagWords.indexOf(search), 99) / 100;
        } else if (icon.tagWords.some(w => w.startsWith(search))) {
          const at = icon.tagWords.findIndex(w => w.startsWith(search));
          score = 3 + Math.min(at, 99) / 100;
        } else if (icon.tagWords.join(' ').includes(search)) {
          score = 4;
        }
        if (score >= 0) scored.push([score, icon.name]);
      }
      scored.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
      setMatches(scored.map(([, name]) => name));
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
      addRecent(`${iconStyle}:${name}`);
      onSelect?.(name, color, nodes, iconStyle);
    },
    [addRecent, color, iconStyle, icons, onSelect]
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
        icon={
          <LucideIconRenderer
            nodes={nodes}
            iconStyle={iconStyle}
            style={{ color }}
          />
        }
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
          autoFocus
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
      <div style={{ padding: '0 12px 4px' }}>
        <RadioGroup
          width="100%"
          items={STYLES}
          value={iconStyle}
          onChange={v => setIconStyle(v as LucideStyle)}
        />
      </div>

      <Scrollable.Root className={pickerStyles.iconScrollRoot}>
        <Scrollable.Viewport className={pickerStyles.scrollViewport}>
          {!icons ? (
            <div className={pickerStyles.groupName}>
              {failed ? 'Could not load icons' : 'Loading icons…'}
            </div>
          ) : (
            <>
              {recent.some(e => e.startsWith(`${iconStyle}:`)) && !keyword ? (
                <div className={pickerStyles.group}>
                  <div className={pickerStyles.groupName}>Recent</div>
                  <div className={pickerStyles.groupGrid}>
                    {recent
                      .filter(entry => entry.startsWith(`${iconStyle}:`))
                      .map(entry => renderButton(entry.split(':')[1]))}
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
