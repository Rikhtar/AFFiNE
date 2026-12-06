import { cssVarV2 } from '@toeverything/theme/v2';
import clsx from 'clsx';
import { type HTMLAttributes, useState } from 'react';

import { Button } from '../button';
import { RadioGroup, type RadioItem } from '../radio';
import * as styles from './icon-picker.css';
import { AffineIconPicker } from './picker/affine-icon/affine-icon-picker';
import { EmojiPicker } from './picker/emoji/emoji-picker';
import { LucideIconPicker } from './picker/lucide/lucide-icon-picker';
import { UploadIconPicker } from './picker/upload/upload-icon-picker';
import { type IconData, IconType } from './type';

const panels: Array<RadioItem> = [
  { value: 'Emoji', className: styles.headerNavItem },
  { value: 'Icons', className: styles.headerNavItem },
  // [custom] more icons + your own pictures
  { value: 'Lucide', className: styles.headerNavItem },
  { value: 'Upload', className: styles.headerNavItem },
];

export const IconPicker = ({
  className,
  style,
  onSelect,
}: Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> & {
  onSelect?: (data?: IconData) => void;
}) => {
  const [activePanel, setActivePanel] = useState<string>('Emoji');
  // [custom] one search for all tabs: type "car" once, switch tabs, still "car"
  const [keyword, setKeyword] = useState('');

  return (
    <div className={clsx(styles.container, className)} style={{ ...style }}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          {/* Nav */}
          <RadioGroup
            items={panels}
            value={activePanel}
            onChange={setActivePanel}
            gap={12}
            padding={0}
            borderRadius={4}
            className={styles.headerNav}
            indicatorStyle={{
              backgroundColor: cssVarV2.button.primary,
              height: 2,
              bottom: -6,
              top: 'unset',
            }}
          />

          {/* Remove */}
          <Button
            variant="plain"
            style={{ color: cssVarV2.text.secondary, fontWeight: 500 }}
            onClick={() => onSelect?.()}
          >
            Remove
          </Button>
        </div>
      </header>
      <main className={styles.main}>
        {activePanel === 'Emoji' ? (
          <EmojiPicker
            keyword={keyword}
            onKeywordChange={setKeyword}
            onSelect={emoji => {
              onSelect?.({ type: IconType.Emoji, unicode: emoji });
            }}
          />
        ) : activePanel === 'Icons' ? (
          <AffineIconPicker
            keyword={keyword}
            onKeywordChange={setKeyword}
            onSelect={(icon, color) => {
              onSelect?.({ type: IconType.AffineIcon, name: icon, color });
            }}
          />
        ) : activePanel === 'Lucide' ? (
          <LucideIconPicker
            keyword={keyword}
            onKeywordChange={setKeyword}
            onSelect={(name, color, nodes, style) => {
              onSelect?.({ type: IconType.Lucide, name, color, nodes, style });
            }}
          />
        ) : activePanel === 'Upload' ? (
          <UploadIconPicker
            onSelect={(src, color) => {
              onSelect?.(
                color
                  ? { type: IconType.Image, src, color }
                  : { type: IconType.Image, src }
              );
            }}
          />
        ) : null}
      </main>
    </div>
  );
};
