// [custom] "Upload" tab: use your own picture as an icon.
// The picture is made square (Fill = crop the middle, Fit = whole picture)
// and kept in its own colors, or turned into a single-color shape.
import { cssVarV2 } from '@toeverything/theme/v2';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '../../../button';
import { RadioGroup } from '../../../radio';
import { ImageIconRenderer } from '../../renderer/custom-icons';
import { colorList, IconColorPicker } from '../affine-icon/affine-icon-picker';
import {
  ACCEPTED_TYPES,
  type IconFit,
  type IconMode,
  loadImage,
  renderIcon,
} from './image-to-icon';
import * as styles from './upload-icon-picker.css';

export const UploadIconPicker = ({
  onSelect,
}: {
  onSelect?: (src: string, color?: string) => void;
}) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fit, setFit] = useState<IconFit>('fill');
  const [mode, setMode] = useState<IconMode>('original');
  const [color, setColor] = useState<string>(colorList[5]);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!image) return;
    try {
      setPreview(renderIcon(image, fit, mode));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [image, fit, mode]);

  const onFile = useCallback(async (file?: File) => {
    if (!file) return;
    try {
      setImage(await loadImage(file));
    } catch (e) {
      setImage(null);
      setPreview(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const iconColor = mode === 'color' ? color : undefined;

  return (
    <div className={styles.root}>
      <input
        ref={fileInput}
        type="file"
        accept={ACCEPTED_TYPES}
        style={{ display: 'none' }}
        data-testid="custom-icon-upload-input"
        onChange={e => {
          onFile(e.target.files?.[0]).catch(console.error);
          e.target.value = '';
        }}
      />

      <div
        className={styles.dropZone}
        onClick={() => fileInput.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault();
          onFile(e.dataTransfer.files?.[0]).catch(console.error);
        }}
      >
        {preview ? (
          <div className={styles.previews}>
            <ImageIconRenderer
              src={preview}
              color={iconColor}
              style={{ fontSize: 64 }}
            />
            <ImageIconRenderer
              src={preview}
              color={iconColor}
              style={{ fontSize: 28 }}
            />
            <ImageIconRenderer
              src={preview}
              color={iconColor}
              style={{ fontSize: 16 }}
            />
          </div>
        ) : (
          <div className={styles.hint}>
            Click or drop a picture here
            <br />
            <span style={{ color: cssVarV2.text.secondary, fontSize: 12 }}>
              PNG, JPG, WEBP or SVG
            </span>
          </div>
        )}
      </div>

      {error ? <div className={styles.error}>{error}</div> : null}

      <div className={styles.row}>
        <span className={styles.label}>Shape</span>
        <RadioGroup
          width={180}
          items={[
            { value: 'fill', label: 'Fill (crop)' },
            { value: 'fit', label: 'Fit (whole)' },
          ]}
          value={fit}
          onChange={v => setFit(v as IconFit)}
        />
      </div>

      <div className={styles.row}>
        <span className={styles.label}>Colors</span>
        <div className={styles.rowEnd}>
          {mode === 'color' ? (
            <IconColorPicker color={color} onChange={setColor} />
          ) : null}
          <RadioGroup
            width={180}
            items={[
              { value: 'original', label: 'Original' },
              { value: 'color', label: 'Single color' },
            ]}
            value={mode}
            onChange={v => setMode(v as IconMode)}
          />
        </div>
      </div>

      <div className={styles.actions}>
        <Button onClick={() => fileInput.current?.click()}>
          {image ? 'Choose another' : 'Choose picture'}
        </Button>
        <Button
          variant="primary"
          disabled={!preview}
          data-testid="custom-icon-upload-use"
          onClick={() => preview && onSelect?.(preview, iconColor)}
        >
          Use as icon
        </Button>
      </div>
    </div>
  );
};
