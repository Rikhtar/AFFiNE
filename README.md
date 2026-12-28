# <img src="packages/frontend/core/public/board-logo.svg" width="36" align="top" alt=""> Board (by Rikhtar)

**Board** is a self-hosted workspace for docs, whiteboards and databases (Docker), with extra features — many of them inspired by Notion.
It is built on **[AFFiNE](https://github.com/toeverything/AFFiNE) v0.27.4** (MIT license): the official AFFiNE server with Board's own web, mobile and admin apps on top, and the server's texts (e-mails, page titles, link previews) renamed to Board.

> ⚠️ Personal project, not affiliated with or supported by the AFFiNE team. Back up your data before switching. Use at your own risk.

## ✨ What's different

**Branding**
- **Everything is called "Board" with its own logo** — browser tab title ("Page · Board"), tab icon / favicons / app icon (`board-logo.svg`), sign-in page, settings, workspace menu, the **admin panel** (`/admin`), the **e-mails** the server sends (logo, texts, footer), link previews and every "AFFiNE" text in all languages. The server calls itself "Board".
- **No AFFiNE marketing links** — no "Download App" button, no Official website / Blog / Contact us header, no "Star us on GitHub" footer, no AFFiNE contact/community/legal links in *About*. (The self-hosting guide link in the admin panel stays.) AFFiNE is MIT-licensed; its copyright notices stay in the code.

**Phones**
- **Phone layout** — phones get AFFiNE's touch layout in the browser (AFFiNE only sends it on its own test server). Tablets and computers keep the desktop layout. Switch with *Settings → Appearance → Use desktop layout*; go back with *Use phone layout* in the sidebar. The choice is remembered per browser.
- **Tables can be edited on the phone** (AFFiNE's default: view only). Sub-items are indented and fold there too. The whiteboard is view-only until you switch on editing in *Settings → Experimental Features*.

**Pages & organising**
- **Home page** — pick any page as your workspace's home page (page ⋯ → *Set as home page*). Board opens it on start and when you switch workspace, and a **Home** button appears in the sidebar. Each workspace has its own.
- **"in Home" label in All docs** — every page that sits anywhere inside your home page (at any depth) is marked *in Home*, so pages without the label are the ones you still need to file.
- **Drag a page into another page** (Notion-style) — drag a page line (or hold the page link itself) onto the middle of another page line: it gets a blue box, drop, and the page moves inside it. Dropping it between lines just moves the line — no page card or copy is created.
- **Deleting a page line really deletes the page** (Notion-style) — when you delete the line or card of a page that isn't linked anywhere else, the page (and the pages only inside it) goes to **Trash**, so it disappears from *All docs*. A message with **Undo** appears (Ctrl+Z works too). Pages still linked from another page, cut & paste, moving by drag and your home page are never trashed. Empty the Trash to delete for good.
- **Sidebar updates instantly** when you reorder pages inside a page (no more collapsing/expanding).
- **Real Duplicate** — *Duplicate* on a page link makes an independent copy of the page **and every page inside it** (links inside the copies point to the copies). The old behaviour is kept as *Duplicate Link*.
- **Page lock** — page ⋯ → *Lock page* protects a page against accidental edits (also on the whiteboard: nothing can be moved). Click *Locked* to edit for this visit; it locks again when you leave.

**Whiteboard (Edgeless)**
- **Shift for straight lines** — hold **Shift** while drawing a line/connector, or while dragging the start/end of an existing one, to keep it at 0°, 45° or 90° (horizontal, vertical or diagonal).
- **More line styles** (Mural-style) — besides Solid and Dash, lines can be **Dotted** or **Long dash** (line toolbar → stroke style). All styles work with every thickness.

**Writing**
- **2 columns** — type `/2 col` to put content side by side (stacks automatically on narrow screens).
- **To-do progress** (Notion-style) — type `/progress` for a live *6/10 Todo · 60%* bar of the page's checkboxes. The same progress can also show on that page's cards and on lines that are just a link to it (e.g. your Home page) — switch it on per page with page ⋯ → *Show to-do progress* (off by default). Tables on the page count too: each row is a to-do, ticked in the table's first checkbox column.
- **No "H1/H2/H3" hover label** next to headings (Notion-style clean look); the fold arrow stays.
- **"Page" wording in the `/` menu** — *New Page* and *Linked Page* instead of *New Doc* / *Linked Doc* (typing the old words still works).

**Tables (databases)**
- **Sub-items** (Notion-style) — table ⋯ → *Sub-items* on. Then a row's menu has *Add Sub-item* / *Move Out of Parent*, and dragging a row onto the **middle** of another row nests it (drop between rows to move it out again). Sub-items are indented under their parent with a fold arrow, at any depth. Parents show how many sub-items are done (*1/3*, first checkbox column) or just how many there are. Sorting works within each level; searching or filtering also shows the matching row's parents. Table view only (Kanban shows every item as its own card); while the table is grouped the rows are shown flat. Deleting a row also deletes its sub-items (Ctrl+Z brings them all back).
- **Delete / Backspace removes an empty row** — on a row where every cell is empty (e.g. a new record, or a parent whose name you just cleared), pressing Delete (Entf) or Backspace on a selected cell deletes the row (with its sub-items) — also for several rows selected by dragging across cells; rows with any content keep AFFiNE's behaviour (clear the cell). Ctrl+Z brings it back.
- **Shift+click selects a range** — click a cell, Shift+click another cell → every cell in between is selected (like a spreadsheet); the same with the row checkboxes on the left (selects all rows in between). **Ctrl+click** (Cmd on Mac) a cell picks separate records (e.g. 1st and 3rd), Ctrl+click again removes one.
- **Type dates straight into the cell** — on a selected date cell just start typing (`5.1.27`, `05.01.2027`, `05012027`…), **Enter** saves, **Esc** cancels, invalid text turns red. A single click only selects the cell; **double-click** or **Enter** opens the calendar (with end date). Closing the calendar gives the keyboard back to the table.
- **New columns are Text columns** (AFFiNE's default was multi-select); change the type in the column menu as usual.
- **Enter finishes a row name** (Notion-style) instead of adding a new line.
- **Shift+Enter = next record, even while typing** — type a name, Shift+Enter, type the next name, Shift+Enter… (also from a date you are typing).
- **Dates as DD.MM.YYYY**, and you can **type** a date instead of only picking it on the calendar.
- **Date ranges** — Notion-style *End date* switch: `01.01.2026 → 01.01.2027`.

**Notion import**
- **Database names stay plain text** — when you export from Notion *without* subpages, Notion links every row name to notion.so. Those names now import as plain text, like in Notion (rows whose pages are in the export still link to the imported pages).
- **Links in table cells are kept** — text cells keep their links (and bold/italic), and Notion *URL* columns become AFFiNE *Link* columns instead of plain text.

**Icons**
- **All 632 AFFiNE icons** (instead of ~120).
- **Lucide icons** in three styles: Outline (2,355), Filled (2,030) and Duotone (1,431), with search.
- **Upload your own picture** as a page/callout icon, in original colours or as a single-colour shape.
- **One search for all icon tabs** — type "car" once and switch between Emoji, Icons and Lucide.
- **Flag emojis show as flags on Windows** (instead of letters like "DE").

## 🚀 How to use it

If you already self-host AFFiNE with Docker Compose, change the image of **both** the `affine` and `affine_migration` services in your `docker-compose.yml` to Board:

```yaml
    image: ghcr.io/rikhtar/board:0.27.4-43
```

Then recreate the containers (e.g. `docker compose up -d`, or *Build* in Synology Container Manager) and hard-reload the browser (Ctrl+F5).
To go back, put the official image (`ghcr.io/toeverything/affine:stable`) back.

Images are built by the GitHub Action *Board image* (`.github/workflows/custom-image.yml`). Tags: `board:0.27.4-<build number>` = a fixed build (recommended), `board:0.27.4` / `board:latest` = the newest build. Builds up to `-40` were also published as `ghcr.io/rikhtar/affine:custom-…`.

**Latest build:** `ghcr.io/rikhtar/board:0.27.4-43` (27 Dec 2026)

## 🗒️ Changelog

| Build | Date | What changed |
|---|---|---|
| `-43` | 28 Dec 2026 | iPhone: no more blur at the top of the installed app (iOS 26+ "scroll edge effect"). Remove the Board icon and add it to the Home Screen again once |
| `-42` | 27 Dec 2026 | Phone layout on phones, with a switch to the desktop layout; tables editable on the phone, sub-items indented there |
| `-41` | 19 Dec 2026 | Board everywhere: admin panel, server e-mails / page titles / link previews, AFFiNE marketing links removed; image only as `ghcr.io/rikhtar/board`; repo renamed to Rikhtar/Board |
| `-40` | 19 Dec 2026 | Image also published as `ghcr.io/rikhtar/board:<version>-<build>` (and `board:latest`) |
| `-39` | 19 Dec 2026 | Rebranded to "Board": name and logo everywhere in the web app |
| `-38` | 16 Dec 2026 | Shift+Enter while typing a name (or date) saves it and adds the next record |
| `-37` | 16 Dec 2026 | Type dates straight into table cells; calendar on double-click / Enter |
| `-36` | 16 Dec 2026 | New table columns default to Text instead of multi-select |
| `-35` | 16 Dec 2026 | To-do progress also counts table rows (first checkbox column) |
| `-34` | 9 Dec 2026 | Notion import: links in table text cells kept, URL columns → Link columns |
| `-33` | 9 Dec 2026 | Ctrl+click picks separate records in a table |
| `-32` | 9 Dec 2026 | Shift+click range selection for cells and row checkboxes |
| `-31` | 9 Dec 2026 | Delete on several selected empty rows deletes them |
| `-30` | 9 Dec 2026 | Deleting a row deletes its sub-items too; Entf on an emptied parent deletes it |
| `-29` | 9 Dec 2026 | Delete/Backspace on an empty table row removes the row |
| `-28` | 9 Dec 2026 | Sub-items fixes: selection box lines up, names only move once there are sub-items, drop box stays visible, whole "Sub-items" row toggles; Enter finishes a row name (Shift+Enter = new line) |
| `-27` | 9 Dec 2026 | Sub-items in table view (nesting, fold arrows, done count) |
| `-26` | 9 Dec 2026 | Hide the "H1/H2/H3" label shown next to headings on hover |
| `-25` | 9 Dec 2026 | To-do progress on links/cards is now optional: page ⋯ → *Show to-do progress* (off by default) |
| `-24` | 9 Dec 2026 | Notion import: database row names no longer link to notion.so when exported without subpages |
| `-23` | 9 Dec 2026 | Deleting a page's line/card moves the page to Trash (with Undo), so it leaves All docs |
| `-22` | 7 Dec 2026 | Holding a page link and dropping it between lines now moves the line (no more page card / copy) |
| `-21` | 7 Dec 2026 | Dotted and Long dash line styles on the whiteboard |
| `-20` | 7 Dec 2026 | Shift straight lines also when dragging the start/end of an existing line |
| `-19` | 7 Dec 2026 | Hold Shift for straight (0°/45°/90°) lines on the whiteboard |
| `-18` | 7 Dec 2026 | `/` menu says *New Page* / *Linked Page* |
| `-17` | 7 Dec 2026 | To-do progress (`/progress`, page cards, link lines) |
| `-16` | 6 Dec 2026 | One search for all icon tabs |
| `-15` | 6 Dec 2026 | Drag a page into another page by holding the link itself |
| `-14` | 6 Dec 2026 | Drag a page into another page (drag handle); sidebar updates instantly on reorder |
| `-13` | 6 Dec 2026 | "in Home" label in All docs |
| `-10` | 6 Dec 2026 | 2 columns; flag emojis on Windows |
| `-8` | 5 Dec 2026 | Home page, page lock (incl. whiteboard), more icons (AFFiNE, Lucide, upload), real Duplicate, DD.MM.YYYY dates with typing, date ranges |

## 📝 Good to know
- Made for the **web app in the browser**. Most features were built for the desktop layout; in the phone layout some are missing (e.g. the Home button and *Locked* button, adding sub-items, dragging pages) — use the desktop layout for those. The official desktop and mobile apps don't include these changes.
- Some features store extra information that **only this version understands** (columns, progress blocks, sub-items, dotted/long-dash lines, end dates, Lucide/uploaded icons, page lock, home page). On official AFFiNE that content is hidden or ignored, and it shows again when you come back to this version — but editing it there can lose it (for example, changing a date in official AFFiNE removes its end date).
- A page counts as "inside" another page when that page links to it — the same rule AFFiNE's sidebar uses.
- Columns are fixed 50/50 and can't be placed inside callouts or lists.
- Every change in the code is marked with a `[custom]` comment.

## 🙏 Credits & license
All credit for AFFiNE goes to [toeverything](https://github.com/toeverything/AFFiNE); the original license terms apply (see [LICENSE](./LICENSE)).
Extra icons: [Lucide](https://lucide.dev) (ISC), [filled-lucide](https://filledlucide.dev) (ISC), [lucide-extended](https://www.npmjs.com/package/lucide-extended-static) (ISC). Flags: [Twemoji](https://github.com/jdecked/twemoji) (CC-BY 4.0) via [country-flag-emoji-polyfill](https://github.com/talkjs/country-flag-emoji-polyfill) (MIT).

---

*Below is the original AFFiNE README.*

---

<div align="center">

<h1 style="border-bottom: none">
    <b><a href="https://affine.pro">AFFiNE.Pro</a></b><br />
    Write, Draw and Plan All at Once
    <br>
</h1>
<a href="https://affine.pro/download">
    <img alt="affine logo" src="https://cdn.affine.pro/Github_hero_image2.png" style="width: 100%">
</a>
<br/>
<p align="center">
  A privacy-focused, local-first, open-source, and ready-to-use alternative for Notion & Miro. <br />
  One hyper-fused platform for wildly creative minds.
</p>

<br/>

<br/>
<a href="https://www.producthunt.com/posts/affine-3?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-affine&#0045;3" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=440671&theme=light" alt="AFFiNE - One&#0032;app&#0032;for&#0032;all&#0032;&#0045;&#0032;Where&#0032;Notion&#0032;meets&#0032;Miro | Product Hunt" style="width: 250px; height: 54px;" width="250" height="54" /></a>
<br/>
<br/>

<div align="center">
    <a href="https://affine.pro">Home Page</a> |
    <a href="https://affine.pro/redirect/discord">Discord</a> |
    <a href="https://app.affine.pro">Live Demo</a> |
    <a href="https://affine.pro/blog/">Blog</a> |
    <a href="https://docs.affine.pro/">Documentation</a>
</div>
<br/>

[![Releases](https://img.shields.io/github/downloads/toeverything/AFFiNE/total)](https://github.com/toeverything/AFFiNE/releases/latest)
[![All Contributors][all-contributors-badge]](#contributors)
[![TypeScript-version-icon]](https://www.typescriptlang.org/)

</div>

<br />
<div align="center">
<em>Docs, canvas and tables are hyper-merged with AFFiNE - just like the word affine (əˈfʌɪn | a-fine).</em>
</div>
<br />

<div align="center">
<img src="https://github.com/toeverything/AFFiNE/assets/79301703/49a426bb-8d2b-4216-891a-fa5993642253" style="width: 100%"/>
</div>

## Getting started & staying tuned with us.

Star us, and you will receive all release notifications from GitHub without any delay!

<img src="https://user-images.githubusercontent.com/79301703/230891830-0110681e-8c7e-483b-b6d9-9e42b291b9ef.gif" style="width: 100%"/>

## What is AFFiNE

[AFFiNE](https://affine.pro) is an open-source, all-in-one workspace and an operating system for all the building blocks that assemble your knowledge base and much more -- wiki, knowledge management, presentation and digital assets. It's a better alternative to Notion and Miro.

## Features

**A true canvas for blocks in any form. Docs and whiteboard are now fully merged.**

- Many editor apps claim to be a canvas for productivity, but AFFiNE is one of the very few which allows you to put any building block on an edgeless canvas -- rich text, sticky notes, any embedded web pages, multi-view databases, linked pages, shapes and even slides. We have it all.

**Multimodal AI partner ready to kick in any work**

- Write up professional work report? Turn an outline into expressive and presentable slides? Summary an article into a well-structured mindmap? Sorting your job plan and backlog for tasks? Or... draw and code prototype apps and web pages directly all with one prompt? With you, [AFFiNE AI](https://affine.pro/ai) pushes your creativity to the edge of your imagination, just like [Canvas AI](https://affine.pro/blog/best-canvas-ai) to generate mind map for brainstorming.

**Local-first & Real-time collaborative**

- We love the idea of local-first that you always own your data on your disk, in spite of the cloud. Furthermore, AFFiNE supports real-time sync and collaborations on web and cross-platform clients.

**Self-host & Shape your own AFFiNE**

- You have the freedom to manage, self-host, fork and build your own AFFiNE. Plugin community and third-party blocks are coming soon. More tractions on [Blocksuite](https://blocksuite.io). Check there to learn how to [self-host AFFiNE](https://docs.affine.pro/self-host-affine).

## Acknowledgement

“We shape our tools and thereafter our tools shape us”. A lot of pioneers have inspired us along the way, e.g.:

- Quip & Notion with their great concept of “everything is a block”
- Trello with their Kanban
- Airtable & Miro with their no-code programmable datasheets
- Miro & Whimiscal with their edgeless visual whiteboard
- Remote & Capacities with their object-based tag system

There is a large overlap of their atomic “building blocks” between these apps. They are not open source, nor do they have a plugin system like Vscode for contributors to customize. We want to have something that contains all the features we love and also goes one step even further.

Thanks for checking us out, we appreciate your interest and sincerely hope that AFFiNE resonates with you! 🎵 Checking https://affine.pro/ for more details ions.

## Contributing

| Bug Reports                                                                                                                                         | Feature Requests                                                                                                                                               | Questions/Discussions                                                         | AFFiNE Community                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [Create a bug report](https://github.com/toeverything/AFFiNE/issues/new?assignees=&labels=bug%2Cproduct-review&template=BUG-REPORT.yml&title=TITLE) | [Submit a feature request](https://github.com/toeverything/AFFiNE/issues/new?assignees=&labels=feat%2Cproduct-review&template=FEATURE-REQUEST.yml&title=TITLE) | [Check GitHub Discussion](https://github.com/toeverything/AFFiNE/discussions) | [Visit the AFFiNE's Discord](https://affine.pro/redirect/discord) |
| Something isn't working as expected                                                                                                                 | An idea for a new feature, or improvements                                                                                                                     | Discuss and ask questions                                                     | A place to ask, learn and engage with others                      |

Calling all developers, testers, tech writers and more! Contributions of all types are more than welcome, you can read more in [docs/types-of-contributions.md](docs/types-of-contributions.md). If you are interested in contributing code, read our [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) and feel free to check out our GitHub issues to get stuck in to show us what you’re made of.

**Before you start contributing, please make sure you have read and accepted our [Contributor License Agreement]. To indicate your agreement, simply edit this file and submit a pull request.**

For **bug reports**, **feature requests** and other **suggestions** you can also [create a new issue](https://github.com/toeverything/AFFiNE/issues/new/choose) and choose the most appropriate template for your feedback.

For **translation** and **language support** you can visit our [Discord](https://affine.pro/redirect/discord).

If you have questions, you are welcome to contact us. One of the best places to get more info and learn more is in the [Discord](https://affine.pro/redirect/discord) where you can engage with other like-minded individuals.

## Templates

AFFiNE now provides pre-built [templates](https://affine.pro/templates) from our team. Following are the Top 10 most popular templates among AFFiNE users,if you want to contribute, you can contribute your own template so other people can use it too.

- [vision board template](https://affine.pro/templates/category-vision-board-template)
- [one pager template](https://affine.pro/templates/category-one-pager-template-free)
- [sample lesson plan math template](https://affine.pro/templates/sample-lesson-plan-math-template)
- [grr lesson plan template free](https://affine.pro/templates/grr-lesson-plan-template-free)
- [free editable lesson plan template for pre k](https://affine.pro/templates/free-editable-lesson-plan-template-for-pre-k)
- [high note collection planners](https://affine.pro/templates/high-note-collection-planners)
- [digital planner](https://affine.pro/templates/category-digital-planner)
- [ADHD Planner](https://affine.pro/templates/adhd-planner)
- [Reading Log](https://affine.pro/templates/reading-log)
- [Cornell Notes Template](https://affine.pro/templates/category-cornell-notes-template)

## Blog

Welcome to the AFFiNE blog section! Here, you’ll find the latest insights, tips, and guides on how to maximize your experience with AFFiNE and AFFiNE AI, the leading Canvas AI tool for flexible note-taking and creative organization.

- [vision board template](https://affine.pro/blog/8-free-printable-vision-board-templates-examples-2023)
- [ai homework helper](https://affine.pro/blog/ai-homework-helper)
- [vision board maker](https://affine.pro/blog/vision-board-maker)
- [itinerary template](https://affine.pro/blog/free-customized-travel-itinerary-planner-templates)
- [one pager template](https://affine.pro/blog/top-12-one-pager-examples-how-to-create-your-own)
- [cornell notes template](https://affine.pro/blog/the-cornell-notes-template-and-system-learning-tips)
- [swot chart template](https://affine.pro/blog/top-10-free-editable-swot-analysis-template-examples)
- [apps like luna task](https://affine.pro/blog/apps-like-luna-task)
- [note taking ai from rough notes to mind map](https://affine.pro/blog/dynamic-AI-notes)
- [canvas ai](https://affine.pro/blog/best-canvas-ai)
- [one pager](https://affine.pro/blog/top-12-one-pager-examples-how-to-create-your-own)
- [SOP Template](https://affine.pro/blog/how-to-write-sop-step-by-step-guide-5-best-free-tools-templates)
- [Chore Chart](https://affine.pro/blog/10-best-free-chore-chart-templates-kids-adults)

## Ecosystem

| Name                                             |                            |                                                                                                                                         |
| ------------------------------------------------ | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [@affine/component](packages/frontend/component) | AFFiNE Component Resources | ![](https://img.shields.io/codecov/c/github/toeverything/affine?style=flat-square)                                                      |
| [@toeverything/theme](packages/common/theme)     | AFFiNE theme               | [![](https://img.shields.io/npm/dm/@toeverything/theme?style=flat-square&color=eee)](https://www.npmjs.com/package/@toeverything/theme) |

## Upstreams

We would also like to give thanks to open-source projects that make AFFiNE possible:

- [Blocksuite](https://github.com/toeverything/BlockSuite) - 💠 BlockSuite is the open-source collaborative editor project behind AFFiNE.
- [y-octo](https://github.com/y-crdt/y-octo) - 🐙 y-octo is a native, high-performance, thread-safe YJS CRDT implementation, serving as the core engine enabling the AFFiNE Client/Server to achieve "local-first" functionality.
- [OctoBase](https://github.com/toeverything/OctoBase) - 🐙 OctoBase is the open-source database behind AFFiNE, local-first, yet collaborative. A light-weight, scalable, data engine written in Rust.

- [yjs](https://github.com/yjs/yjs) - Fundamental support of CRDTs for our implementation on state management and data sync on web.
- [electron](https://github.com/electron/electron) - Build cross-platform desktop apps with JavaScript, HTML, and CSS.
- [React](https://github.com/facebook/react) - The library for web and native user interfaces.
- [napi-rs](https://github.com/napi-rs/napi-rs) - A framework for building compiled Node.js add-ons in Rust via Node-API.
- [Jotai](https://github.com/pmndrs/jotai) - Primitive and flexible state management for React.
- [async-call-rpc](https://github.com/Jack-Works/async-call-rpc) - A lightweight JSON RPC client & server.
- [Vite](https://github.com/vitejs/vite) - Next generation frontend tooling.
- Other upstream [dependencies](https://github.com/toeverything/AFFiNE/network/dependencies).

Thanks a lot to the community for providing such powerful and simple libraries, so that we can focus more on the implementation of the product logic, and we hope that in the future our projects will also provide a more easy-to-use knowledge base for everyone.

## Contributors

We would like to express our gratitude to all the individuals who have already contributed to AFFiNE! If you have any AFFiNE-related project, documentation, tool or template, please feel free to contribute it by submitting a pull request to our curated list on GitHub: [awesome-affine](https://github.com/toeverything/awesome-affine).

<a href="https://github.com/toeverything/affine/graphs/contributors">
  <img alt="contributors" src="https://opencollective.com/affine/contributors.svg?width=890&button=false" />
</a>

## Self-Host

Begin with Docker to deploy your own feature-rich, unrestricted version of AFFiNE. Our team is diligently updating to the latest version. For more information on how to self-host AFFiNE, please refer to our [documentation](https://docs.affine.pro/self-host-affine).

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/toeverything/AFFiNE)

[![Run on Sealos](https://sealos.io/Deploy-on-Sealos.svg)](https://sealos.io/products/app-store/affine)

## Feature Request

For feature requests, please see [discussions](https://github.com/toeverything/AFFiNE/discussions/categories/ideas).

## Building

### Codespaces

From the GitHub repo main page, click the green "Code" button and select "Create codespace on master". This will open a new Codespace with the (supposedly auto-forked
AFFiNE repo cloned, built, and ready to go).

### Local

See [BUILDING.md] for instructions on how to build AFFiNE from source code.

## Contributing

We welcome contributions from everyone.
See [docs/contributing/tutorial.md](./docs/contributing/tutorial.md) for details.

## License

### Editions

- AFFiNE Community Edition (CE) is the current available version, it's free for self-host under the MIT license.

- AFFiNE Enterprise Edition (EE) is yet to be published, it will have more advanced features and enterprise-oriented offerings, including but not exclusive to rebranding and SSO, advanced admin and audit, etc., you may refer to https://affine.pro/pricing for more information

See [LICENSE] for details.

[all-contributors-badge]: https://img.shields.io/github/contributors/toeverything/AFFiNE
[license]: ./LICENSE
[building.md]: ./docs/BUILDING.md
[update page]: https://affine.pro/blog?tag=Release%20Note
[jobs available]: ./docs/jobs.md
[latest packages]: https://github.com/toeverything/AFFiNE/pkgs/container/affine-self-hosted
[contributor license agreement]: https://github.com/toeverything/affine/edit/canary/.github/CLA.md
[stars-icon]: https://img.shields.io/github/stars/toeverything/AFFiNE.svg?style=flat&logo=github&colorB=red&label=stars
[codecov]: https://codecov.io/gh/toeverything/affine/branch/canary/graphs/badge.svg?branch=canary
[node-version-icon]: https://img.shields.io/badge/node-%3E=18.16.1-success
[typescript-version-icon]: https://img.shields.io/github/package-json/dependency-version/toeverything/affine/dev/typescript
[react-version-icon]: https://img.shields.io/github/package-json/dependency-version/toeverything/AFFiNE/react?filename=packages%2Ffrontend%2Fcore%2Fpackage.json&color=rgb(97%2C228%2C251)
[blocksuite-icon]: https://img.shields.io/github/package-json/dependency-version/toeverything/AFFiNE/@blocksuite/store?color=6880ff&filename=packages%2Ffrontend%2Fcore%2Fpackage.json&label=blocksuite
