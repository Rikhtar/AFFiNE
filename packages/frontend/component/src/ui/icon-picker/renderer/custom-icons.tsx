// [custom] React drawing of Lucide and uploaded-image icons.
// Data is checked with the same helpers the editor uses.
import {
  isSafeImageDataUrl,
  sanitizeIconColor,
  sanitizeIconNodes,
} from '@blocksuite/affine/shared/services';
import { createElement, type CSSProperties, type SVGProps } from 'react';

export const LucideIconRenderer = ({
  nodes,
  color,
  style,
  ...props
}: {
  nodes: unknown;
  color?: string;
} & SVGProps<SVGSVGElement>) => {
  const safeColor = sanitizeIconColor(color);
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      style={{ ...(safeColor ? { color: safeColor } : {}), ...style }}
    >
      {sanitizeIconNodes(nodes).map(([tag, attrs], i) =>
        createElement(tag, { key: i, ...attrs })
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
