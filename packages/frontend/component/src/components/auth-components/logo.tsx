// [custom] Board branding: logo + name (was the AFFiNE wordmark)
import { BoardLogoIcon } from '../../ui/board-logo';

export const Logo = () => {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        height: 48,
        fontSize: 30,
        fontWeight: 700,
        color: 'currentColor',
        fontFamily: 'var(--affine-font-family)',
      }}
    >
      <BoardLogoIcon fontSize={36} />
      Board
    </span>
  );
};
