export enum IconType {
  Emoji = 'emoji',
  AffineIcon = 'affine-icon',
  Blob = 'blob',
  // [custom] more icon kinds (same values as in blocksuite's IconType)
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
      // [custom] uploaded picture; with a color it is drawn as a silhouette
      type: IconType.Image;
      src: string;
      color?: string;
    };
