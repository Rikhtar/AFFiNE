// [custom] Board branding: the app logo (replaces AFFiNE's Logo1Icon).
import { type SVGProps, useId } from 'react';

export const BoardLogoIcon = ({
  width,
  height,
  fontSize,
  style,
  ...props
}: SVGProps<SVGSVGElement> & { fontSize?: number | string }) => {
  const gradientId = useId();
  const size = fontSize ?? '1em';
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={width ?? size}
      height={height ?? size}
      style={{ flexShrink: 0, ...style }}
      aria-label="Board"
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6C5CE7" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill={`url(#${gradientId})`} />
      <rect x="11" y="13" width="42" height="38" rx="6" fill="#fff" />
      <path
        d="M18 37c4-11 8-11 10-5s5 6 8-3 6-7 10-2"
        fill="none"
        stroke="#6C5CE7"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/** The logo as an SVG string (for lit templates / plain HTML). */
export const BOARD_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="board-logo-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6C5CE7"/><stop offset="1" stop-color="#3B82F6"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#board-logo-g)"/><rect x="11" y="13" width="42" height="38" rx="6" fill="#fff"/><path d="M18 37c4-11 8-11 10-5s5 6 8-3 6-7 10-2" fill="none" stroke="#6C5CE7" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
