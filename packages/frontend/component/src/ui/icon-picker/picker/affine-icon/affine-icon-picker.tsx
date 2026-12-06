import keywords from '@blocksuite/icons/keywords/en.json';
import * as allIcons from '@blocksuite/icons/rc';
import { cssVarV2 } from '@toeverything/theme/v2';
import {
  type KeyboardEvent,
  startTransition,
  useCallback,
  useEffect,
  useState,
} from 'react';

import { IconButton } from '../../../button';
import Input from '../../../input';
import { Menu } from '../../../menu';
import { Scrollable } from '../../../scrollbar';
import { AffineIconRenderer } from '../../renderer/affine-icon';
import * as pickerStyles from '../picker.css';
import * as styles from './affine-icon-picker.css';

type Icon = {
  name: string;
  keywords: string[];
};

// [custom] show all of AFFiNE's icons (not only the 120 "Emoji Panel" ones),
// in groups. The original set comes first as "Popular".
const GROUP_ORDER: Array<[string, string]> = [
  ['Emoji Panel', 'Popular'],
  ['Colorful', 'Colorful'],
  ['System', 'System'],
  ['Editor', 'Editor'],
  ['Line & arrow', 'Arrows & lines'],
  ['Shape', 'Shapes'],
  ['Math', 'Math'],
  ['filled', 'Filled'],
  ['Brand', 'Brands'],
  ['Others', 'Others'],
  ['Master', 'More'],
];

const iconGroups: Array<{ name: string; icons: Icon[] }> = (() => {
  const all = keywords as Record<string, Icon[]>;
  const seen = new Set<string>();
  const keys = [
    ...GROUP_ORDER.map(([key]) => key),
    ...Object.keys(all).filter(k => !GROUP_ORDER.some(([g]) => g === k)),
  ];
  return keys
    .map(key => {
      const label = GROUP_ORDER.find(([g]) => g === key)?.[1] ?? key;
      const groupIcons = (all[key] ?? []).filter(icon => {
        if (seen.has(icon.name)) return false;
        if (!(`${icon.name}Icon` in allIcons)) return false;
        seen.add(icon.name);
        return true;
      });
      return { name: label, icons: groupIcons };
    })
    .filter(group => group.icons.length > 0);
})();

export const colorList: string[] = [
  cssVarV2.block.callout.icon.red,
  cssVarV2.block.callout.icon.orange,
  cssVarV2.block.callout.icon.yellow,
  cssVarV2.block.callout.icon.green,
  cssVarV2.block.callout.icon.teal,
  cssVarV2.block.callout.icon.blue,
  cssVarV2.block.callout.icon.purple,
  cssVarV2.block.callout.icon.magenta,
  cssVarV2.block.callout.icon.grey,
];

const useRecentIcons = () => {
  const [recentIcons, setRecentIcons] = useState<Array<string>>([]);

  useEffect(() => {
    const recentIcons = localStorage.getItem('recentIcons');
    setRecentIcons(recentIcons ? recentIcons.split(',') : []);
  }, []);

  const add = useCallback((icon: string) => {
    setRecentIcons(prevRecentIcons => {
      const newRecentIcons = [
        icon,
        ...prevRecentIcons.filter(e => e !== icon),
      ].slice(0, 10);
      localStorage.setItem('recentIcons', newRecentIcons.join(','));
      return newRecentIcons;
    });
  }, []);

  return {
    recentIcons,
    add,
  };
};

/** [custom] color chooser shared by the Icons, Lucide and Upload tabs */
export const IconColorPicker = ({
  color,
  onChange,
}: {
  color: string;
  onChange: (color: string) => void;
}) => {
  const setColor = onChange;
  return (
    <Menu
      contentOptions={{
        side: 'bottom',
        align: 'center',
        sideOffset: 4,
      }}
      items={
        <div className={styles.colorList}>
          {colorList.map(color => (
            <IconButton
              key={color}
              size={18}
              style={{ padding: 2 }}
              icon={
                <div
                  className={styles.colorDot}
                  style={{ background: color }}
                />
              }
              onClick={() => setColor(color)}
            />
          ))}
        </div>
      }
    >
      <IconButton
        size={18}
        style={{
          width: 32,
          height: 32,
          border: `1px solid ${cssVarV2.layer.insideBorder.border}`,
        }}
        icon={<div className={styles.colorDot} style={{ background: color }} />}
      />
    </Menu>
  );
};

export const AffineIconPicker = ({
  onSelect,
  keyword: sharedKeyword,
  onKeywordChange,
}: {
  onSelect?: (icon: string, color: string) => void;
  // [custom] search text shared by all tabs (set by IconPicker)
  keyword?: string;
  onKeywordChange?: (keyword: string) => void;
}) => {
  const [filteredGroups, setFilteredGroups] =
    useState<typeof iconGroups>(iconGroups);
  const [localKeyword, setLocalKeyword] = useState('');
  const keyword = sharedKeyword ?? localKeyword;
  const setKeyword = onKeywordChange ?? setLocalKeyword;
  const [color, setColor] = useState<string>(cssVarV2.block.callout.icon.blue);

  const { recentIcons, add: addRecentIcon } = useRecentIcons();

  useEffect(() => {
    startTransition(() => {
      if (!keyword) {
        setFilteredGroups(iconGroups);
        return;
      }
      const search = keyword.toLowerCase();
      setFilteredGroups(
        iconGroups
          .map(group => ({
            ...group,
            icons: group.icons.filter(
              icon =>
                icon.name.toLowerCase().includes(search) ||
                icon.keywords.some(kw => kw.includes(search))
            ),
          }))
          .filter(group => group.icons.length > 0)
      );
    });
  }, [keyword]);

  const handleIconSelect = useCallback(
    (icon: string) => {
      addRecentIcon(icon);
      onSelect?.(icon, color);
    },
    [addRecentIcon, onSelect, color]
  );

  const handleSearchKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      e.stopPropagation();
    },
    []
  );

  return (
    <div className={pickerStyles.root}>
      {/* Search */}
      <header className={pickerStyles.searchContainer}>
        <Input
          value={keyword}
          onChange={setKeyword}
          autoFocus
          onKeyDown={handleSearchKeyDown}
          className={pickerStyles.searchInput}
          preFix={
            <div style={{ marginLeft: 10, lineHeight: 0 }}>
              <allIcons.SearchIcon
                style={{ color: cssVarV2.icon.primary, fontSize: 16 }}
              />
            </div>
          }
          placeholder="Filter..."
        />

        <IconColorPicker color={color} onChange={setColor} />
      </header>

      {/* Content */}
      <Scrollable.Root className={pickerStyles.iconScrollRoot}>
        <Scrollable.Viewport className={pickerStyles.scrollViewport}>
          {/* Recent */}
          {recentIcons.length ? (
            <div className={pickerStyles.group}>
              <div className={pickerStyles.groupName} data-group-name="Recent">
                Recent
              </div>
              <div className={pickerStyles.groupGrid}>
                {recentIcons.map(iconName => (
                  <IconButton
                    size={24}
                    style={{ padding: 4 }}
                    key={iconName}
                    icon={
                      <AffineIconRenderer style={{ color }} name={iconName} />
                    }
                    onClick={() => handleIconSelect(iconName)}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {/* Groups */}
          {filteredGroups.map(group => (
            <div className={pickerStyles.group} key={group.name}>
              <div
                className={pickerStyles.groupName}
                data-group-name={group.name}
              >
                {group.name}
              </div>
              <div className={pickerStyles.groupGrid}>
                {group.icons.map(icon => (
                  <IconButton
                    size={24}
                    style={{ padding: 4 }}
                    key={icon.name}
                    title={icon.name}
                    icon={
                      <AffineIconRenderer style={{ color }} name={icon.name} />
                    }
                    onClick={() => handleIconSelect(icon.name)}
                  />
                ))}
              </div>
            </div>
          ))}
          {filteredGroups.length === 0 ? (
            <div className={pickerStyles.groupName}>No icons found</div>
          ) : null}
        </Scrollable.Viewport>
        <Scrollable.Scrollbar />
      </Scrollable.Root>
    </div>
  );
};
