import type { UniComponent } from '@blocksuite/affine-shared/types';
import { createIdentifier } from '@blocksuite/global/di';
export enum IconType {
  Emoji = 'emoji',
  AffineIcon = 'affine-icon',
  Blob = 'blob',
  // [custom] more icon kinds, see ./custom-icons.ts
  Lucide = 'lucide',
  Image = 'image',
}

export type IconData =
  | {
      type: IconType.Emoji;
      unicode: string;
    }
  | {
      type: IconType.AffineIcon;
      name: string;
      color: string;
    }
  | {
      type: IconType.Blob;
      blob: Blob;
    }
  | {
      // [custom] Lucide icon, stored as its SVG shapes
      type: IconType.Lucide;
      name: string;
      color: string;
      nodes: [string, Record<string, string | number>][];
      /** outline (default), filled or duotone */
      style?: 'outline' | 'filled' | 'duotone';
    }
  | {
      // [custom] uploaded picture (small square data URL); with a color it
      // is shown as a single-color silhouette
      type: IconType.Image;
      src: string;
      color?: string;
    };

export * from './custom-icons';

export interface IconPickerService {
  iconPickerComponent: UniComponent<{ onSelect?: (data?: IconData) => void }>;
}

export const IconPickerServiceIdentifier =
  createIdentifier<IconPickerService>('IconPickerService');
