// [custom] Board branding for the (upstream) AFFiNE server inside the image.
//
// The server is not rebuilt: this script edits texts in its compiled bundle
// (dist/main.js) — e-mails, the page <title>, link previews, server name —
// and turns on the phone layout.
// Every patch must match, otherwise the image build fails, so an AFFiNE
// update that changes these texts is noticed instead of silently skipped.
//
// usage: node patch-server.mjs /app/dist/main.js
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2] ?? '/app/dist/main.js';
let code = readFileSync(file, 'utf8');

const ASSETS =
  'https://raw.githubusercontent.com/Rikhtar/Board/custom-features/packages/frontend/core/public';

/** exact replacements: [from, to, minimum number of matches] */
const exact = [
  // link previews (og/twitter) and icons in the server-rendered page
  ['https://affine.pro/og.jpeg', `${ASSETS}/favicon-512.png`, 1],
  ['<meta name="twitter:site" content="@AffineOfficial" />', '', 1],
  ['/favicon.ico?v=2', '/favicon.ico?v=board1', 1],
  // default server name (shown in the app and e-mails): just "Board"
  ['env.selfhosted?"AFFiNE Self-hosted"', 'env.selfhosted?"Board"', 2],
  // e-mail header logo
  [
    'https://cdn.affine.pro/mail/2023-8-9/affine-logo.png',
    `${ASSETS}/imgs/board-text-logo.png`,
    1,
  ],
  // e-mail footer: no AFFiNE social links, own tagline, no ToEverything
  ['["Github","Twitter","Discord","Youtube","Reddit"]', '[]', 1],
  [
    'One hyper-fused platform for wildly creative minds',
    'Docs, whiteboards and databases in one place',
    1,
  ],
  ['" ToEverything"', '" Board"', 1],
];

for (const [from, to, min] of exact) {
  const count = code.split(from).length - 1;
  if (count < min) {
    console.error(`[board] patch not found (${count}x): ${from}`);
    process.exit(1);
  }
  code = code.split(from).join(to);
  console.log(`[board] ${count}x ${from.slice(0, 60)}`);
}

// Every remaining stand-alone word "AFFiNE" in texts → "Board".
// Code names (AFFiNEConfig, AFFiNELogger, AFFiNE_PRO_…) are not touched
// because a letter, digit or _ follows them. The version message the
// clients read (`AFFiNE ${env.version} Server`) is kept as it is.
const KEEP = ['`AFFiNE ${env.version} Server`'];
KEEP.forEach((text, i) => {
  code = code.split(text).join(`\u0000KEEP${i}\u0000`);
});
let words = 0;
code = code.replace(/(?<![A-Za-z0-9_$.])AFFiNE(?![A-Za-z0-9_])/g, () => {
  words++;
  return 'Board';
});
KEEP.forEach((text, i) => {
  code = code.split(`\u0000KEEP${i}\u0000`).join(text);
});
if (words < 40) {
  console.error(`[board] only ${words} texts renamed, expected 40+`);
  process.exit(1);
}
console.log(`[board] ${words}x AFFiNE → Board in texts`);

// Phone layout: AFFiNE sends the mobile app to phones only on its own test
// server (`env.namespaces.canary`). Board always sends it, unless this browser
// chose "Use desktop layout" (cookie, see core/src/utils/board-layout.ts).
// Two places: the start page and /workspace/... pages.
let layouts = 0;
code = code.replace(
  /env\.namespaces\.canary(&&[\w$.(), ]{1,40}\(\{ua:([\w$]+)\.headers\["user-agent"\])/g,
  (_, isMobileCall, req) => {
    layouts++;
    return `!/(?:^|;\\s*)board_layout=desktop/.test(${req}.headers.cookie??"")${isMobileCall}`;
  }
);
if (layouts !== 2) {
  console.error(`[board] phone layout: patched ${layouts} places, expected 2`);
  process.exit(1);
}
console.log(`[board] ${layouts}x phone layout for phones`);

// iOS 26+ blurs the top of an installed app ("scroll edge effect") while the
// status bar is black-translucent. Same change as in the web apps' template.html.
const statusBars = code.split('content="black-translucent"').length - 1;
if (statusBars !== 1) {
  console.error(`[board] status bar: found ${statusBars} places, expected 1`);
  process.exit(1);
}
code = code.replace('content="black-translucent"', 'content="default"');
console.log('[board] 1x status bar without blur');

writeFileSync(file, code);
