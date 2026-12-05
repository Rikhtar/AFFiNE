// [custom] React drawing of Lucide and uploaded-image icons.
// Data is checked with the same helpers the editor uses.
import {
  isSafeImageDataUrl,
  lucideRootAttributes,
  sanitizeIconColor,
  sanitizeIconNodes,
} from '@blocksuite/affine/shared/services';
import { createElement, type CSSProperties, type SVGProps } from 'react';

/** "stroke-width" -> "strokeWidth" for React */
const toReactProps = (attrs: Record<string, string | number>) =>
  Object.fromEntries(
    Object.entries(attrs).map(([key, value]) => [
      key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()),
      value,
    ])
  );

export const LucideIconRenderer = ({
  nodes,
  color,
  iconStyle,
  style,
  ...props
}: {
  nodes: unknown;
  color?: string;
  /** outline (default), filled or duotone */
  iconStyle?: unknown;
} & SVGProps<SVGSVGElement>) => {
  const safeColor = sanitizeIconColor(color);
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      {...toReactProps(lucideRootAttributes(iconStyle))}
      {...props}
      style={{ ...(safeColor ? { color: safeColor } : {}), ...style }}
    >
      {sanitizeIconNodes(nodes).map(([tag, attrs], i) =>
        createElement(tag, { key: i, ...toReactProps(attrs) })
      )}
    </svg>
  );
};

export const ImageIconRenderer = ({
  src,
  color,
  className,
  style,
}: {
  src: unknown;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) => {
  if (!isSafeImageDataUrl(src)) return null;
  const safeColor = sanitizeIconColor(color);
  const size: CSSProperties = {
    width: '1em',
    height: '1em',
    display: 'inline-block',
    flexShrink: 0,
  };
  if (safeColor) {
    const url = `url("${src}")`;
    return (
      <span
        className={className}
        style={{
          ...size,
          backgroundColor: safeColor,
          maskImage: url,
          WebkitMaskImage: url,
          maskSize: 'contain',
          WebkitMaskSize: 'contain',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
          ...style,
        }}
      />
    );
  }
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className={className}
      style={{ ...size, objectFit: 'cover', borderRadius: 3, ...style }}
    />
  );
};
