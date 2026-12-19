// [custom] Board branding (was the AFFiNE logo)
export const Logo = () => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Board"
    >
      <defs>
        <linearGradient id="board-admin-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6C5CE7" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#board-admin-logo-g)" />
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
