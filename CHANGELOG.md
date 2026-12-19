# @vex/ui

## 0.40.0

### Minor Changes

- 513c5e2: The cat pictures (felons.vexoul.net) are in the site switcher.
- 513c5e2: `VxComments` without `item` lists a whole site's comments for moderators, with an `#actions` slot on each; comments say what they're on (`item`). Someone a site blocked from commenting is told so.

## 0.39.1

### Patch Changes

- 3de13e7: The cat pictures site's address is felons.vexoul.net.
- 63feba5: Dialogs, toasts and other overlays teleported to `<body>` show the site's accent instead of the default pale blue.

## 0.39.0

### Minor Changes

- 836fbe1: Likes and comments: `@vex/ui/social` (`createSocial(account, site)`) talks to vex-auth, `VxLikeButton` is a heart with a count, `VxComments` shows and takes an item's comments. `VxFileDrop` is a box to drop or pick files. `VxIcon` gets `heart` and `heart-full`. The cat pictures site is in `SITES` as `cats`, hidden until it is live. A site's name in the header comes from its host, not its id. `VxAvatar` without a picture is round again.

## 0.38.0

### Minor Changes

- aa40469: `VxTagInput`: `comma-splits` (default on) turns off splitting at commas, so only Enter adds a value and a comma can be part of it (a regular expression like `/a{3,}/`). New `problems` prop (value → reason) marks a chip already in the list as a problem: red, with the reason on hover and for screen readers.
  
  Behaviour change for existing inputs with `allow-new`: pasting several lines now adds one value per line (each line also cut at commas, as before), where a single-line input used to join the lines into one value.

## 0.37.0

### Minor Changes

- 0bf761a: `VxCallout` takes `dismissable`: a close button that emits `dismiss` (the page clears its error). `VxSaveBar` takes `error-dismissable` and emits `dismiss-error`.

## 0.36.3

### Patch Changes

- 462cf07: VxDateInput blocks form submit (setCustomValidity, Enter) while its text isn't a valid date and emits `invalid-change`; error toasts last 6 s, pause on hover/focus, and aren't evicted by non-error toasts.

## 0.36.2

### Patch Changes

- 699ceb5: Bump `@vex/platform-web` to v0.15.0 (job dismiss/retry and schedules).

## 0.36.1

### Patch Changes

- 8769bc2: Fix bug-hunt findings: `signOut` only signs the UI out when the service accepted the logout (or the session was already gone), and now resolves `true` when signed out and `false` when not, so callers can show an error, and a `/v2/me` answer in flight during sign-out no longer signs the user back in; `VxButton` as a link emits `click`; `VxTagInput` closes its list on Tab; `VxDateRange` presets count calendar days across DST changes; `VxToc` no longer rescans on every mutation when a heading is empty.
- 48c2a17: VxIcon: `settings` is a gear (it read as a sun or a light), and a new `back` chevron.

## 0.36.0

### Minor Changes

- 4ff3921: Opt-in phone layout for docs: `.vx-table.is-stack` stacks a table's rows below 600px (cells with `data-label` get their label), and `.vx-wrap-code` on a page or section wraps its `.vx-code` blocks, with `.vx-code.is-scroll` to keep one scrolling.
- 4916327: Add the `--vx-partial` token, a lime between `--vx-ok` and `--vx-warn`, for a little downtime that is still fine.

## 0.35.2

### Patch Changes

- 71c69be: Fix four component bugs: VxTooltip links its bubble to the focused trigger (aria-describedby), VxStepper resets the field when a typed value clamps back to the model, VxDialog leaves itself open when Escape closes a popover inside it, and VxDialog mounted already open moves focus in and restores it on close.

## 0.35.1

### Patch Changes

- 6f9aaec: Glass reflection now loops without a seam: `--vx-glass-reflect` starts its stops at 0, so it repeats every 1600px and fits the 3200px tile.

## 0.35.0

### Minor Changes

- 2aeb31c: The account client (`@vex/ui/account`) now talks to vex-auth `/v2`: `/v2/me` and `/v2/logout`, writes send the CSRF token as `X-CSRF-Token` (`CSRF_HEADER`), and the user's name is read from `display_name`. `AuthUser` is unchanged. A site must take this together with a vods-core that also uses `/v2`: `/v1` routes refuse `X-CSRF-Token` writes.

## 0.34.0

### Minor Changes

- e9b0307: New colour token `--vx-corruption` (`#ff7ab2`): a pink outside the status scale for something altered or unusual,
  such as the operators in doomtp's command text. About 8.7:1 on `--vx-bg`.

## 0.33.0

### Minor Changes

- 5b843aa: Usability pass from the design review:
  
  - `--vx-on-bad`: dark ink on `--vx-bad` fills (danger-solid button, LIVE chip and badge), about 8:1 instead of 2.6:1.
  - Inputs and the tag input get the same 2px `:focus-visible` ring as every other control.
  - `syncDocumentTitle(router, site)` sets `document.title` to `"<page> · <site>"` from `route.meta.title`.
  - On touch screens (`pointer: coarse`) small controls and segmented options are 32px tall.
  - `VxSelect` works from the keyboard (arrows, Page Up/Down, Home/End, type-ahead, Enter/Space, Escape) as a
    select-only combobox with `aria-activedescendant`.
  - New tokens `--vx-hover-faint`, `--vx-selected`, `--vx-scrim` and `--vx-text-xs/sm/md/lg`; `components.css` uses
    them instead of raw colours and pixel sizes, and no UI text is below 11px (the 9px and 10px labels grew).
  - New control `VxIcon` (`name`, `size`, `title`): inline SVG line icons in `currentColor` for control buttons, with
    the names in `VX_ICONS` (the watch page's set from vods-core). Decorative unless it has a `title`.

### Patch Changes

- 6370333: platform.css maps `--vxp-on-bad` onto `--vx-on-bad`; pin @vex/platform-web v0.14.0.

## 0.32.0

### Minor Changes

- c560b15: Add `VxTagInput`: chips plus a text input for tags or any list of values. It picks from `options` as a combobox
  (prefix matches first; ↑/↓, Enter or Tab, Esc), takes free text with `allowNew` and `validate` (comma or Enter; a
  pasted comma list adds each value), shows `locked` chips that can't be removed, and caps at `max`. Backspace in the
  empty input selects the last chip, then removes it. New types `TagOption` and `LockedTag`; `VxPopover` takes a
  `panelId`.

## 0.31.0

### Minor Changes

- 5bbbebd: VxDateInput: `seconds` (with `time`) types and stores the time to the second (`2026-10-23T14:05:09`, like `datetime-local` with `step=1`); `parseDate` and `isoDateTime` take a matching `seconds` argument.
- 5bbbebd: VxLoadState: `data` comes back non-null in the default slot (`v-slot="{ data }"`), so content needs no `v-if`; `margin` spaces the error, skeleton and empty stand-ins; with `stale` and `empty`, a failed refresh shows `#empty` under the warning instead of the content.
- 5bbbebd: VxSaveBar: `errorTitle` and `statusText` (the count line) props alongside `saveLabel` and `undoLabel`; the defaults keep today's wording.
- 5bbbebd: VxStatTile: a `#before-sub` slot for content between the headline and the sub line.
- 5bbbebd: VxTable: `wrap` lets cells wrap on narrow sites too (a `nowrap` column still keeps one line), `headless` drops the header row, `span` makes a cell cover the next columns (colspan), and a `rowKey` function now gets the row index as its second argument.

### Patch Changes

- 6cea2cd: VxStarfield: resizing the window (a side pane opening or closing) no longer moves the stars. The sky is laid out on a fixed field at least the screen's size, so the pointer parallax, drift, band and nebula no longer depend on the canvas width; a resize only reveals or hides stars. Reduced motion is unchanged.

## 0.30.0

### Minor Changes

- 4022e11: VxConfirm: `confirmIgnoreCase` accepts the typed `confirmText` in any case (a Twitch login, say).
- ba42f6a: VxLoadState: `stale` keeps the content when a refresh fails, with a warning and Try again above it (`staleTitle`, default "Couldn't refresh, showing older data").
- bbd0b21: VxStatusDot: `size="lg"` for the dot beside a page title, a 14px dot with the label at the heading's size.

### Patch Changes

- e7f04bd: VxTable: the row type takes interfaces as well as type aliases (`Row extends object`).

## 0.29.0

### Minor Changes

- 7df28a2: `VxAccountMenu` (and `VxAccount`) start the menu with a Profile item linking to `https://vexoul.net/account`. `profile-href` points it elsewhere; `:profile-href="null"` leaves it out.
- 02c82fb: `VxAccountMenu` shows the signed-in user's name to the left of the avatar; at 700px and below only the avatar shows. The trigger keeps its "Account: name" label.
- 02cf7da: New `--vx-caution` colour (#f2994a, amber between `--vx-warn` and `--vx-bad`) for "worse than degraded, not yet down". `Health` gains `'caution'`, so `VxUptimeBar` ticks, `VxStatusDot` and `VxChip tone="caution"` use it. The Tokens story lists every colour token with its value and meaning.
- 92c5518: New `VxDateInput`: a text field for `YYYY-MM-DD` (or, with `time`, `YYYY-MM-DD HH:mm`, 24 h) with a calendar button. Typing and pasting work; the value keeps the native inputs' shape (`2026-10-23`, `2026-10-23T14:05`). `VxDateRange` uses it instead of native date pickers. `parseDate`, `monthGrid`, `isoDate`, `isoDateTime` and `showDate` are exported (also from `@vex/ui/utils`).
- 0fca1d1: Glass: the values picked in the glass lab (border 14%, top highlight 13%, sheen 4%, lit rim 10%, reflection 4%), and
  the window reflection now drifts down by itself at 5px/s on top of following the scroll. `--vx-glass-drift-time`
  sets the speed (one 3200px loop; default `640s`); it pauses while the tab is hidden, and reduced motion stops it.
- 778e434: New `VxLoadState` (error with "Try again", skeleton rows while loading, empty state, then the content) and `VxConfirm` (a confirm dialog: title, confirm label, `tone="danger"`, `loading`, optional type-to-confirm `confirm-text`).
- e7621b4: New `VxNavBar` (a section's own nav: label, links with the current one marked, `#lead` and `#trail` slots), `VxPageHead` (eyebrow, h1 title, actions, a line of text) and the `.vx-facts` class for label/value lists (`.is-inline` for label beside value).
- b287c2f: New `VxTextarea` (multi-line VxInput) and `VxSaveBar` (sticky "N unsaved changes" bar with Undo and Save, an error slot above, `submit` to make Save the form's submit button). Fix: `mono` on `VxInput` now actually switches to the mono font.
- 70bd0b6: New `VxStatTile`: an overview tile with an eyebrow, a status dot and headline, a line under it, an optional link on and a default slot, its left edge in the status colour (ok, warn, caution, down/live, off).
- aae3011: `VxTable` fits hand-written tables: `#head-<key>` header slots, `#empty`, `index` in cell slots, `rowKey` as a function, `rowClass`, and column `class`, `nowrap` and `wrap` (a prose column that wraps even on narrow sites).

## 0.28.1

### Patch Changes

- 3bcf368: Headings (`.vx-display`) take the site's accent: `--vx-heading-from`/`--vx-heading-to` are now worked out under `[data-site]` too, where they were stuck on the default accent and read as near-white body text.

## 0.28.0

### Minor Changes

- bd29d8b: The panel glass is reusable: `--vx-glass-panel` holds the whole background (reflection, sheen and tint, with each layer's position, size and attachment), and `--vx-glass-rim-mask` holds the mask that cuts a `::after` down to the lit rim. `.vx-panel` and `.vxp-panel` now use them, so another stylesheet can match the panels with `background: var(--vx-glass-panel)` instead of copying the layers. No visual change.
- f812c51: A page's starfield (VxSiteShell) now stays put on screen while the page scrolls over it; the pointer parallax is unchanged. VxStarfield draws at its own size, which is still its parent's by default. New `.vx-glass-rim` class gives any element the panel's lit rim, so a theme's own panel class doesn't copy the `::after`.

## 0.27.0

### Minor Changes

- 0d2882b: VxAccountMenu's sign-out item now reads "Sign out" (it still ends every session), and a new `checking` prop greys out Sign in with the tooltip "Checking sign-in…". VxAccount sets it until the account check finishes.

### Patch Changes

- 4f3bd32: Softer window reflections on glass panels: the bands drop from 5% to 3%. The strength is now one token, `--vx-glass-streak`.

## 0.26.0

### Minor Changes

- 2e3a933: Add `VxToc` (an "On this page" table of contents with scroll-spy), and make headings stand out from body text: accent-tinted `.vx-display` gradient, rule above page sections, accent sub-headings.
- 09ea34d: Glass, picked in the lab's /design/glass: no backdrop blur anywhere (panels, buttons, inputs, code), a thinner tint, a lit rim on `.vx-panel`, and seeded window reflections pinned to the screen that drift at half the scroll speed (VxSiteShell sets `--vx-scroll-y`). New tokens `--vx-glass-rim` and `--vx-glass-reflect`.

### Patch Changes

- ddb475e: VxStarfield: star positions no longer depend on the page height. The sky is built from fixed tiles seeded by their page-absolute position, and pointer parallax is measured against a fixed 900px, so content loading, collapsing or resizing no longer makes the stars jump.

## 0.25.0

### Minor Changes

- c3a715a: The package is now `@vex/ui`, installed from `github:vexouLuna/vex-ui`, and it uses `@vex/platform-web` 0.9.0. Sites
  change their imports from `@vexoulz/ui` (and `/account`, `/utils`, the CSS entries) to `@vex/ui` when they bump, together
  with `@vex/platform-web`. Sign-in now sends its CSRF token as `X-Vex-CSRF` (`CSRF_HEADER`); vex-auth accepts both names.
  The site list's `repo` fields and the footer's issue and commit links point at the renamed `vexouLuna/*` repos, and the
  footer credit reads "made by vexouLuna".

## 0.24.1

### Patch Changes

- f6d2a77: `platform.css` gives platform-web's chat user card the popup fill with a frosted blur, so it reads clearly over chat
  instead of showing the lines behind it.

## 0.24.0

### Minor Changes

- 985d531: Windows (`.vx-panel`) and platform-web panels (`platform.css`) are clear glass: no blur, a thin tint, a sheen and a lit top edge (new tokens `--vx-glass-clear`, `--vx-glass-sheen`, `--vx-glass-edge`), so the stars stay sharp behind them. Code blocks (`.vx-code`) are frosted glass like the buttons. Platform-web dialogs keep the near-opaque popup fill.

## 0.23.0

### Minor Changes

- 41f641d: `@vexoulz/ui/platform.css`: @vexoulz/platform-web's `--vxp-*` variables mapped onto the Deep Field tokens, on plain
  `:root` (platform-web v0.5.0+ keeps its defaults under `:where(:root)`). Replaces the copies in doomtp-web and
  vods-core, and gives platform-web's accent the site's colour inside a site shell (`[data-site]`) instead of the
  neutral one.

## 0.22.0

### Minor Changes

- 5ffde6c: Hatch tokens for the diagonal-stripe patterns: `--vx-hatch` (light stripes), `--vx-hatch-dark` (dark stripes over a colour), `--vx-hatch-bad` (error stripes) and `--vx-hatch-faint` (the placeholder fill). The placeholder and the restricted chapter in `.vx-chapterbar` now use them; the restricted stripe is `--vx-ink` instead of pure white (#f2f2f2 vs #fff at 35%).

## 0.21.0

### Minor Changes

- 08fa15a: `createAccount()` defaults to the production vexoulz-auth and reads the site's `VITE_AUTH_BASE` itself; new `<VxAccount>` (VxAccountMenu wired to `useAccount()`); the tab-return listener is removed when the app unmounts or on `account.dispose()`.
- a3c1e5b: `VxInput` takes `width`, `grow` and `maxWidth`, and `VxPlaceholder` takes `flush` (no border or corners, fills its box), so sites stop sizing them through `:deep()` on private classes.
- 8600dcd: `useResource`, `usePoll` and `useNow` in `@vexoulz/ui/utils` (and the main entry): loads that abort and outrun stale ones and keep the last good data, polling that pauses on a hidden tab, and a shared ticking clock.
- 660a11c: New `@vexoulz/ui/utils` subpath: `clamp`, `place`, the game and Twitch colours, `learnGameColors`, `useDismiss` and the `useToast()` store, with no component or style attached.

## 0.20.1

### Patch Changes

- d5ba1c1: `VxStarfield` stops its animation frame loop while scrolled out of view instead of waking up every frame to skip
  drawing, and picks it up again when it comes back.

## 0.20.0

### Minor Changes

- de9eaab: Real brand art: `VxMark` (the vexoul.net mark, currentColor) is now the site switcher's default mark, coloured with the site accent, and `VxNoThumbnail` is the 16:9 stand-in for streams and VODs without a thumbnail. `VxTwitchGlyph` (Twitch's glyph, currentColor) replaces the account menu's sign-in placeholder.

## 0.19.0

### Minor Changes

- 8766500: `keekivods` is an outside link now, like the shop (`external: true`, no `repo`): it has its own look and isn't built on this library, so it is no longer a `SiteId`. It keeps its accent for the link and stays `hidden` until the site is live.
- 386b18a: `keekivods` is no longer `hidden`: keekivods.vexoul.net is live, so it shows in the site switcher.

## 0.18.0

### Minor Changes

- 7ca4f63: `keekivods` (keekivods.vexoul.net, keeki_dechu's VOD archive) joins `SITES` with its own accent, `--vx-accent-keekivods`. It is `hidden` (left out of the switchers) until the site is live.

## 0.17.0

### Minor Changes

- 2fa2d41: The site name reads as the new hostname: `vexoul.net`, `vods.vexoul.net`. `VxLockup` writes "vexoul" and shows ".net" by default (header and footer included; `:net="false"` drops it), and the switcher's labels name vexoul.net.

## 0.16.1

### Patch Changes

- eab3273: The shop moves to `shop.vexoul.net`: its `SITES` host and link now use it.

## 0.16.0

### Minor Changes

- a3af956: The shop gets an accent, salmon (`#cb8c7c`), so its link and switcher dot can be coloured like the other sites'. New type `AccentSiteId` names every entry with an accent; `SiteId` still names only the sites built on this library.

## 0.15.0

### Minor Changes

- 06f5ef9: The sites move to `vexoul.net`: `SITES` hosts and links, the account menu note and the starfield's default seed now
  use it. The shop keeps its own domain.

## 0.14.0

### Minor Changes

- 2e3b73c: `NavItem` takes `external`: the header nav opens that link in a new tab and marks it with ↗, like the site switcher
  does for sites off the network.

## 0.13.1

### Patch Changes

- 4260085: VxTooltip's bubble takes the overlay base (`vx-overlay`) like the other overlays moved into `<body>`, so it's in
  the site's font and color instead of the browser default.

## 0.13.0

### Minor Changes

- 366f65d: VxSegmented: disabled options now look disabled (faded, struck through, not-allowed cursor), and options take a
  `title` tooltip, e.g. to say why one is off.

## 0.12.0

### Minor Changes

- 8b3190c: `VxSiteSwitcher`: other sites open in a new tab (the current site still opens in place).

## 0.11.0

### Minor Changes

- d845641: `VxTabs`: when the tabs don't fit, the side with more fades out under an arrow button that scrolls the row, and the
  chosen tab is kept in view. The component's root is now a `.vx-tabs-wrap` around the `.vx-tabs` tablist.

## 0.10.0

### Minor Changes

- 9c8d410: VxPopover (and so VxSelect, VxAccountMenu and VxSiteSwitcher) teleports its panel to `<body>` and places it from
  its trigger, so a dialog, a table's scroller or a sideways-scrolling bar no longer cuts it off. It follows the trigger
  while the page scrolls and sits above dialogs. A percentage `width` is now of the trigger's width, and on VxSelect it makes the select fill its container. VxTooltip's bubble is teleported the same way, so a table's scroller no longer hides it. `useDismiss`
  takes several elements. New `.vx-form-row`: a row of fields and buttons that stays lined up with the fields'
  controls when a field shows help or error text underneath.

## 0.9.0

### Minor Changes

- bc41aa0: `@vexoulz/ui/account`: the shared *.vexoulz.net sign-in from a site's side. `createAccount({ authBase })` (installed
  with `app.use`) and `useAccount()` give the signed-in user from vexoulz-auth, `signIn()`, `signOut({ everywhere })`,
  and `request()` for credentialed calls with the CSRF header. Without `authBase` the account is disabled.
  `VxAccountMenu`'s disabled title now says sign-in isn't available here, not "coming soon".

## 0.8.0

### Minor Changes

- af00cc4: dtp.vexoulz.net and status.vexoulz.net are live: both are listed in the site switchers.

## 0.7.0

### Minor Changes

- 1aff2f6: For status.vexoulz.net:
  
  - `status` in `SITES` (lavender accent, hidden until the site is live, repo `vexouLuna/vex-status`).
  - `VxStatusDot` takes `status="down"`: plain red, where `live` is red with a halo. Its statuses other than `live`
    are the new `Health` type (`ok | warn | down | off`).
  - `VxUptimeBar`: a row of ticks, one per check, hour or day, coloured by `Health`, with each tick's label shown on
    hover or focus. `slots` pads it to a fixed length so stacked bars line up; `selectable` with
    `v-model:selected` makes the ticks buttons (arrow keys move between them) so a page can show the chosen one in
    full.

### Patch Changes

- 182e80c: `VxTooltip` keeps its bubble on screen: near a side of the screen it slides sideways, and with no room above it
  opens below.

## 0.6.1

### Patch Changes

- c3e6bce: vods' accent is a brighter mint green (`#51ffa8`, was `#74e39a`).

## 0.6.0

### Minor Changes

- ada1cec: Fixes that sites used to patch around, and less work at runtime:
  
  - `VxInput` passes attributes and listeners (`aria-*`, `min`, `@blur`, …) to its `<input>`; `class`/`style` stay on
    the wrapper.
  - `VxSiteShell` takes `header` (off for theater-style views), and a page's own shell now fills the window
    (`min-height: 100dvh`, `100dvh` when `fill`) on the site background, with `html`/`body` margins reset. Sites can
    drop their copies of those rules.
  - `VxButton` takes `block` (full width).
  - `VxPopover` focuses its panel's `[autofocus]` element on open, stays above later siblings while open, and only
    listens on the document while open (`useDismiss` attaches its listeners only while active).
  - New `timeAgo(isoOrMs)` time helper.
  - No more `!important` in the header and chapter bar styles; removed the unused `.vx-btn-group`, `.vx-breadcrumbs`
    and `.vx-avatar-initials` classes and the `.vx-panel.is-pop` selector.
  - `twitchColor` caches readable colours; learned box-art hues are applied once per frame instead of once per image.

## 0.5.1

### Patch Changes

- a745251: Footer: the year is back in the credit ("made by vEXOULZ with 🧻 · 2026"); both emoji are drawn at text size and
  every item shares one line height, so the words line up; the switcher's label lines up with the build below it on
  phones.

## 0.5.0

### Minor Changes

- 5bd5d19: Emoji render as Twemoji on every site: `fonts.css` adds a self-hosted Twemoji face ("Vx Twemoji") after Geist in
  both font stacks. It only covers characters that are emoji by default, so text symbols (arrows, ▶, ⚙) keep the
  text font, and the full set (~430 KB) loads only on pages that show other emoji than the footer's.
  
  Footer: the build sits next to the site switcher, then "🛑 report an issue" and the credit, now "made by vEXOULZ
  with 🧻", on the right. On phones: switcher | report, then build | credit.

## 0.4.1

### Patch Changes

- 5390581: Footer: "report an issue" gets a red ❗ (Twemoji) and sits on the switcher's row on phones, with the credit and build
  on their own row below.

## 0.4.0

### Minor Changes

- 3e7aebd: The footer shows which build of the site is running (the commit, linked to it on GitHub, plus a release version
  when there is one) and a "report an issue" link to the site's GitHub issues. Sites pass their build with
  `app.use(VxBuild, { commit })`; `SITES` entries gain `repo`.

## 0.3.0

### Minor Changes

- a716ccd: One list of sites, `SITES` in `src/sites.ts`: each entry has its host, switcher line, link and accent colour, and
  `hidden` leaves a site that isn't live yet out of the switchers (dtp, for now). The accent CSS is generated from it,
  so a new site is one entry. `--vx-info` replaces `--vx-accent-root` where the pale blue meant "info" (info callouts,
  placeholders in code); `--vx-accent-<id>` and `.vx-accent-<id>` still exist, now generated. `SiteInfo.id` is a
  plain string; `NetworkSiteId` is the id of any entry.

## 0.2.1

### Patch Changes

- de75a58: vods' accent is green (`#74e39a`) instead of orange. It's brighter and more saturated than `--vx-ok`, so an ok status
  still reads apart from the accent.

## 0.2.0

### Minor Changes

- bd60aae: The header brand (`VxSiteSwitcher brand`) links to the site's home page from every other page, so there's always a
  way back. Its caret is a separate button that still opens the site menu. On the home page, the whole brand opens the
  menu as before. The new `home` prop (default `/`) says where home is.

### Patch Changes

- 6201a58: Bare `code`, `kbd`, `samp` and `pre` inside a site use `--vx-font-mono` instead of the browser's default monospace,
  so they match the rest of the site (and a site's own font stack, like dtp's Twemoji sign, reaches them too).
- f4b3bc1: `.vx-table` rows hug their text (7px above and below) instead of always being 44px tall, so a table of one-line
  rows no longer floats its words in empty space. A table with controls in its cells (buttons, inputs, switches,
  steppers, segmented controls) keeps 44px rows, so rows with and without a button still line up.

## 0.1.2

### Patch Changes

- d03a930: Game colours can come from box art: `learnGameColors()` samples each game's art once and `gameColor()` then uses
  its dominant hue (same muted saturation and lightness as before, so every game stays in one pastel family and
  readable on black). Games without art, or with grey art, keep the name-based hue. Also exports `dominantHue`,
  `setGameHue`, `hasGameHue` and `sampleHue`.
- 86e30a4: Posters get a solid colour band along the bottom (`PosterGame.color`, or the game's colour). `gamePalette(names)`
  gives neighbouring games with similar hues different shades so they stay apart; `VxChapterBar` takes it as `palette`.
- 1eaf4d9: `VxPosters` keeps its z-order to itself (`isolation: isolate`), so posters in a scrolling menu no longer paint over a
  sticky header above them.
- b00b9f5: `VxInput type="search"` no longer shows the browser's own clear button next to the `clearable` one.

## 0.1.1

### Patch Changes

- 7f58ae1: VxPopover slides sideways to stay on screen when its alignment would push it past the viewport edge (narrow
  phones). New `clampX` helper in the placement utils.

## 0.1.0

### Minor Changes

- 8614834: First release of the Deep Field library: tokens, base styles, site chrome (shell, header, footer, site switcher,
  account menu), controls, overlays, feedback, data and media components, and Histoire stories.
