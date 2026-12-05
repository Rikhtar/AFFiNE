import type { ReactNode } from 'react';

import { AffineIconRenderer } from './renderer/affine-icon';
import { ImageIconRenderer, LucideIconRenderer } from './renderer/custom-icons';
import { type IconData, IconType } from './type';

export const IconRenderer = ({
  data,
  fallback,
  ...props
}: {
  data?: IconData;
  fallback?: ReactNode;
}) => {
  if (!data) {
    return fallback ?? null;
  }

  if (data.type === IconType.Emoji && data.unicode) {
    return data.unicode;
  }
  if (data.type === IconType.AffineIcon && data.name) {
    return (
      <AffineIconRenderer name={data.name} color={data.color} {...props} />
    );
  }
  // [custom] Lucide and uploaded-image icons
  if (data.type === IconType.Lucide && data.nodes) {
    return (
      <LucideIconRenderer
        nodes={data.nodes}
        color={data.color}
        iconStyle={data.style}
        {...props}
      />
    );
  }
  if (data.type === IconType.Image && data.src) {
    const { className, style } = props as {
      className?: string;
      style?: React.CSSProperties;
    };
    return (
      <ImageIconRenderer
        src={data.src}
        color={data.color}
        className={className}
        style={style}
      />
    );
  }
  if (data.type === IconType.Blob) {
    // Not supported yet
    return null;
  }

  return fallback ?? null;
};
