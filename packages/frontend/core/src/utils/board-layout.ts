// [custom] Phones get the phone layout (the mobile app). "Use desktop layout"
// saves a cookie in this browser; the server reads it to decide which app to
// send (see tools/board/patch-server.mjs), so switching needs a reload.
const COOKIE = 'board_layout';

export function isDesktopLayoutChosen() {
  return /(?:^|;\s*)board_layout=desktop/.test(document.cookie);
}

export function switchLayout(layout: 'desktop' | 'phone') {
  const maxAge = layout === 'desktop' ? 60 * 60 * 24 * 365 : 0;
  // oxlint-disable-next-line unicorn/no-document-cookie
  document.cookie = `${COOKIE}=desktop; path=/; max-age=${maxAge}; samesite=lax`;
  // the other layout doesn't know every address of this one: start at home
  location.assign('/');
}
