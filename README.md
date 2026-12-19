# vex-ui

<!-- conventions:begin: synced from vexouLuna/conventions; edit it there, then run `conventions sync` -->
[![CI](https://github.com/vexouLuna/vex-ui/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vexouLuna/vex-ui/actions/workflows/ci.yml?query=branch%3Amain)
[![version](https://img.shields.io/github/v/tag/vexouLuna/vex-ui?sort=semver&label=version)](https://github.com/vexouLuna/vex-ui/tags)
[![conventions v4.3.0](https://img.shields.io/badge/conventions-v4.3.0-blue)](https://github.com/vexouLuna/conventions/tree/v4.3.0)
<!-- conventions:end -->

Shared design for every `*.vexoul.net` site ("Deep Field"). The repo holds two things:

- **`@vex/ui`** (`src/`): the library the sites use. Tokens, base styles and Vue 3 + TypeScript components,
  documented in Histoire.
- **The design lab** (`lab/`): the Vue app where the look was worked out. It's still the place to try out and
  compare ideas before they go into the library.

```bash
npm install
npm run story:dev   # http://localhost:6006  component stories (Histoire)
npm run dev         # http://localhost:5174  design lab (opens /design/deepfield/v4)
npm test            # vitest
npm run typecheck   # vue-tsc
npm run build       # library → dist/ (index.js, style.css, types/)
git config core.hooksPath .conventions/githooks   # once per clone: branch-name rules, see CONTRIBUTING.md
```

`main` is merge-only and branches follow [Conventional Branch](https://conventional-branch.github.io/)
(`feature/…`, `bugfix/…`, `hotfix/…`, `release/…`, `chore/…`). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Using it in a site

Sites install a tagged version straight from git. The `prepare` script builds the package on install, so `dist/`
is never committed.

```bash
npm install github:vexouLuna/vex-ui#v0.1.0
```

```ts
// main.ts
import '@vex/ui/fonts.css' // self-hosted Geist, Geist Mono and Twemoji for emoji (your bundler emits the font files)
import '@vex/ui/style.css' // tokens, base shell, component styles
import '@vex/ui/platform.css' // only with @vex/platform-web: its --vxp-* variables on Deep Field tokens
```

```vue
<script setup lang="ts">
import { VxAccountMenu, VxButton, VxSiteShell, useToast } from '@vex/ui'
const { show } = useToast()
</script>

<template>
  <VxSiteShell site="vods" :nav="[{ label: 'VODs', to: '/vods' }, { label: 'Games', to: '/games' }]">
    <template #account><VxAccountMenu disabled /></template> <!-- or wired to useAccount(), below -->
    <VxButton @click="show('Link copied')">Copy link</VxButton>
  </VxSiteShell>
</template>
```

- `VxSiteShell` draws the starfield (seeded by the site's hostname), the 48px header, the footer and the toast host.
  It also sets `data-site` on `<html>`, so dialogs and toasts teleported to `<body>` keep the site's accent.
- The sites themselves are one list, `SITES` in [`src/sites.ts`](src/sites.ts): host, one line for the switcher,
  link, accent colour, and `hidden` for a site that isn't live yet (left out of the switchers, except on itself).
  The switchers, the sky seed and the accent CSS (`--vx-accent-<id>`, `[data-site=<id>]`, `.vx-accent-<id>`) all
  come from it, so adding or removing a site is one entry there, then a release that the sites pick up.
- The footer shows which build is running, linked to its commit, and a "report an issue" link to the site's `repo`
  from that list. Each site passes its commit at build time: `define: { __COMMIT__: … }` in `vite.config.ts` (the
  output of `git rev-parse HEAD`), then `app.use(VxBuild, { commit: __COMMIT__ })` in `main.ts`. A site that tags
  releases can add `version` too.
- Links use `RouterLink` when vue-router is installed and a plain `<a>` otherwise. The library doesn't depend on
  vue-router.
- Every class and token is prefixed `vx-` / `--vx-`, so site CSS won't collide with it.
- **vex-ui is dark-only by design.** Deep Field is a night sky: the tokens set `color-scheme: dark` and there is
  no light set or `prefers-color-scheme` switch. A site that needs a light page uses its own look (keeki-vods) and
  `@vex/ui/utils` for the logic.
- Colours and type come from tokens (`src/styles/tokens.css`): washes `--vx-hover-faint` / `--vx-hover` /
  `--vx-selected`, `--vx-scrim` behind dialogs, `--vx-on-bad` for text on a `--vx-bad` fill,
  `--vx-corruption` (pink, outside the status scale) for something altered or unusual, and the UI text sizes
  `--vx-text-xs` (11px, the smallest) / `-sm` 12 / `-md` 13 / `-lg` 14.
- Next to `@vex/platform-web`'s plain-class buttons, the variants line up like this:

  | `VxButton` / `.vx-btn` | `.vxp-btn` (platform-web) |
  |---|---|
  | `variant="primary"` / `.is-primary` | `.primary` |
  | `variant="danger"` / `.is-danger` | `.danger` |
  | `variant="danger-solid"` / `.is-danger-solid` | `.danger-solid` |
  | `size="sm"` / `.is-sm` | `.sm` |
  | `variant="ghost"`, `block`, `pressed`, `icon` | no equivalent |

### Signing in (`@vex/ui/account`)

One sign-in covers every site: [vex-auth](https://github.com/vexouLuna/vex-auth) keeps the session, and a
site asks it who is signed in. `createAccount()` uses the production service (`DEFAULT_AUTH_BASE`,
`https://auth.vexoul.net`) unless the site's `VITE_AUTH_BASE` names another one (`http://127.0.0.1:8090` for a local
`auth-dev`). Set empty (a friend's instance, a dev server without it) the account is disabled and "Sign in" is
greyed out. An explicit `authBase` option wins over both.

```ts
// main.ts
import { createAccount } from '@vex/ui/account'
app.use(createAccount())
```

```vue
<!-- the header: VxAccountMenu wired to useAccount(); the default slot adds menu items -->
<template #account><VxAccount /></template>
```

`VxAccount` is `VxAccountMenu` with the user, the disabled state, sign-in and "sign out everywhere" filled in from
`useAccount()`. For anything else, read the account directly:

```ts
import { useAccount } from '@vex/ui/account'
const account = useAccount()
```

`user` is `{ id, login, displayName, avatar, color }` or `null`, `ready` turns true after the first check, and
`request(path, init)` makes a credentialed call to the service with the CSRF header on writes (the VOD site's
watch progress uses it). A tab that comes back into view after a minute checks again, so signing out everywhere
on another site shows up; the app's unmount (or `account.dispose()`) removes that listener.

| group | components |
|---|---|
| chrome | `VxSiteShell` `VxSiteHeader` `VxSiteFooter` `VxSiteSwitcher` `VxLockup` `VxAccountMenu` `VxAccount` `VxLink` |
| controls | `VxButton` `VxInput` `VxField` `VxSelect` `VxStepper` `VxSwitch` `VxCheckbox` `VxRadioGroup` `VxSlider` `VxDateRange` `VxTabs` `VxSegmented` `VxPagination` `VxTagInput` `VxIcon` `VxFileDrop` |
| overlays | `VxPopover` `VxMenuItem` `VxMenuLabel` `VxMenuSeparator` `VxDialog` `VxToastHost` + `useToast()` `VxTooltip` |
| feedback | `VxCallout` `VxProgress` `VxSpinner` `VxSkeleton` `VxEmptyState` |
| data | `VxTable` `VxChip` `VxStatusDot` `VxUptimeBar` `VxAvatar` `VxKbd` |
| media | `VxStarfield` `VxPosters` `VxChapterBar` `VxPlaceholder` |
| social | `VxLikeButton` `VxComments` |

- Tab titles: `syncDocumentTitle(router, 'vexoul.net')` in `main.ts` sets `document.title` to
  `"<page> · vexoul.net"` after each navigation, from the route's `meta: { title: 'OBS sources' }` (just the site on
  a route without one). A page whose title depends on its data (a channel's name) sets `document.title` itself.

Helpers are exported as well: `gameColor`, `twitchColor`, `pageRange`, `place` (popover placement), `stepValue`,
`formatDuration`, and the seeded star generator.

### Likes and comments (`@vex/ui/social`)

vex-auth keeps the likes and comments of every site. A site names its items; its name must be some vex-auth client's
`social_site`.

```ts
import { createSocial } from '@vex/ui/social'
const social = createSocial(useAccount(), 'cats')
const photo = ref(await social.item('42')) // { likes, liked, comments }
```

```vue
<VxLikeButton v-model="photo" :send="(on) => social.like('42', on)" what="this photo" />
<VxComments :social="social" item="42" @added="photo.comments++" @removed="photo.comments--" />
```

Anyone can like, signed in or not; `VxComments` offers the sign-in to write. A failed call throws a `SocialError`
whose `message` can be shown as it is.

### Logic without the look (`@vex/ui/utils`)

A site with its own look (keeki-vods) can still share the logic: `@vex/ui/utils` exports `clamp`, `place` /
`clampX`, the game and Twitch colours (`gameColor`, `gamePalette`, `twitchColor`, ...), `learnGameColors`,
`useDismiss` (close on an outside click or Escape), the `useToast()` store, and three data composables:

- `useResource(load, { source })` loads, and again when `source` changes. A newer load aborts the older one and
  always wins; the last good `data` stays while reloading and when a reload fails (`error` holds what it threw).
- `usePoll(load, every, { source })` is a `useResource` that also reloads every `every` ms while the tab is visible,
  and right away on coming back to it if the data is older than that.
- `useNow(every)` is a clock for "updated 12s ago"; everything on the same interval shares one timer.

All three clean up (timers, listeners, the load in flight) when their component or `effectScope` goes away. It reaches no component and no CSS
(a test checks), and it is the same code the components use, so the store is shared with `VxToastHost`.

```ts
import { gameColor, place, useDismiss, usePoll, useToast } from '@vex/ui/utils'
```

## Releasing

1. Any PR that changes `src/` adds a changeset (`npm run changeset`).
2. On a `release/x-y-z` branch, `npm run release` bumps the version and writes `CHANGELOG.md`. Merge it.
3. Tag the merge on `main` and push: `git tag vX.Y.Z && git push --tags`.
4. Sites bump `github:vexouLuna/vex-ui#vX.Y.Z` (Renovate opens those PRs).

The sites publish with `publish-site.yml` from [vexouLuna/conventions](https://github.com/vexouLuna/conventions). The copy
that used to live here is still served at the `v0.1.0` tag until every site has switched.

## Rules

- One control height (`--vx-ctl`, 32px; 26px small) for buttons, inputs, selects and the avatar, plus one
  header height (48px) on every page, signed in or out. On a touch screen (`pointer: coarse`) small controls and
  segmented options are 32px too, so no tap target is smaller.
- Icon buttons are square. State changes swap the icon or colour, never the size; confirmations show as a toast.
- Popovers open towards free space, stay below the header and scroll when they don't fit.
- **Mobile has the same functions as desktop.** Controls reflow and tables scroll sideways; nothing is hidden.
- All images and logos are placeholders (`VxPlaceholder`) until real assets exist.

## Layout

```
src/
  index.ts                     public exports
  styles/                      tokens.css, base.css, components.css → dist/style.css; fonts.css and platform.css (separate)
  components/{chrome,controls,overlays,feedback,data,media}/Vx*.vue
  composables/                 useToast, useSite, useDismiss
  utils/                       place, pagination, number, color, random, perlin, starfield, time
  types.ts
stories/                       Histoire stories, one file per component group
tests/                         vitest (utils + components)
lab/                           the design lab (routes below)
docs/                          repo-layout.md, implementation-plan.md
```

| lab path | what |
|---|---|
| `/design/deepfield/v4` | **latest**: all pages (root, vods, watch, dtp, dtp admin/explain, UI kit), design and state controls, mobile/desktop frames |
| `/design/deepfield/v3` … `/design/deepfield` | earlier rounds, kept for comparison |
| `/design` | the original four directions |

Lab settings live in the URL (`?page=&w=&o=`), so a link reproduces exactly what you were looking at.

## Infrastructure

This repo is host-agnostic: it builds and publishes, nothing more. Details about where or how the sites are
hosted (machines, addresses, proxy or tunnel config, server paths, deploy scripts) belong in the private
`homelab-docs` repo and must never be committed here. `.gitignore` blocks `.env*` (except `.env.example`),
`*.local.*` and `/deploy.local/` so local host files can't slip in. The implementation plan is in
[docs/implementation-plan.md](docs/implementation-plan.md).

## Credits

Emoji are drawn with [Twemoji](https://github.com/twitter/twemoji) (© Twitter, Inc. and other contributors,
[CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)), from Mozilla's font build (Apache 2.0). See
[src/fonts/ATTRIBUTION.md](src/fonts/ATTRIBUTION.md).
