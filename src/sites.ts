// The vex network: every site, in one list. The site switchers (header and footer), the page frame's sky seed
// and each site's accent colour all come from here, so adding a site is one entry below; removing one is deleting
// its entry (the type checker then points at anything still naming it).

export interface SiteInfo {
  id: string
  host: string
  /** One line for the switcher. */
  what: string
  href: string
  /** The site's accent colour. Every site built on this library has one; an outside link (the shop) may. */
  accent?: string
  /** Hosted somewhere else: opens as an outside link. */
  external?: boolean
  /** Left out of the switchers (not live yet). A page on that site still shows itself as "here". */
  hidden?: boolean
  /** The site's GitHub repo (`owner/name`): the footer links its build and "report an issue" there. */
  repo?: string
}

export const SITES = [
  { id: 'root', host: 'vexoul.net', what: 'links, socials, stream status', href: 'https://vexoul.net', accent: '#d5e0ff', repo: 'vexouLuna/vex-root' },
  // Vods green is kept apart from --vx-ok by being brighter and more saturated.
  { id: 'vods', host: 'vods.vexoul.net', what: 'past broadcasts + chat replay', href: 'https://vods.vexoul.net', accent: '#51ffa8', repo: 'vexouLuna/vex-vods' },
  { id: 'dtp', host: 'dtp.vexoul.net', what: 'chat bot, commands, docs', href: 'https://dtp.vexoul.net', accent: '#c9b27c', repo: 'vexouLuna/doomtp-web' },
  // Status lavender: clear of the green, yellow and red its pages are full of.
  { id: 'status', host: 'status.vexoul.net', what: 'service health, uptime', href: 'https://status.vexoul.net', accent: '#b9a8ff', repo: 'vexouLuna/vex-status' },
  // Shop salmon: dtp's tan turned toward red, so the two read as kin without being mistaken for each other.
  { id: 'shop', host: 'shop.vexoul.net', what: 'merch', href: 'https://shop.vexoul.net', accent: '#cb8c7c', external: true },
  // keeki_dechu's VOD archive: a friend's site with its own look, not built on this library, so an outside link like
  // the shop. Keeki blue, the same accent as the site itself.
  { id: 'keekivods', host: 'keekivods.vexoul.net', what: "keeki_dechu's past broadcasts", href: 'https://keekivods.vexoul.net', accent: '#539cc1', external: true },
  // The cat pictures. The id says what it is, not where, so the address can change. Toe-bean pink.
  { id: 'cats', host: 'felons.vexoul.net', what: 'cat pictures', href: 'https://felons.vexoul.net', accent: '#ffa8c8', repo: 'vexouLuna/vex-felons' },
] as const satisfies readonly SiteInfo[]

type Site = (typeof SITES)[number]
/** Every entry with an accent: its `--vx-accent-<id>` and `.vx-accent-<id>` exist. */
export type AccentSiteId = Extract<Site, { accent: string }>['id']
/** A site built on this library: every entry with an accent that is not an outside link. */
export type SiteId = Exclude<Extract<Site, { accent: string }>, { external: true }>['id']
/** Any entry in the network, including outside links. */
export type NetworkSiteId = Site['id']

/** An entry, with its id narrowed to the network's ids. */
export type NetworkSite = SiteInfo & { id: NetworkSiteId }
const ALL: readonly NetworkSite[] = SITES
const byId = new Map(ALL.map((s) => [s.id, s]))
export const siteInfo = (id: NetworkSiteId): NetworkSite => byId.get(id)!

/** The text colour class for a site's name or dot (muted for one with no accent). */
export const accentClass = (s: NetworkSite) => (s.accent ? `vx-accent-${s.id}` : 'vx-accent-muted')

/** The entries a switcher lists: everything not hidden, plus the current site even when it is. */
export const switcherSites = (current?: string): NetworkSite[] => ALL.filter((s) => !s.hidden || s.id === current)

/**
 * The accent rules for every site: `--vx-accent-<id>` on :root, `[data-site=<id>]` switching `--vx-accent`, and a
 * `.vx-accent-<id>` text colour. Generated from SITES so a new site needs no CSS of its own.
 */
export function siteAccentCss(): string {
  const withAccent = SITES.filter((s): s is Extract<Site, { accent: string }> => 'accent' in s)
  return [
    `:root { ${withAccent.map((s) => `--vx-accent-${s.id}: ${s.accent};`).join(' ')} }`,
    ...withAccent.map((s) => `[data-site='${s.id}'] { --vx-accent: var(--vx-accent-${s.id}); }`),
    ...withAccent.map((s) => `.vx-accent-${s.id} { color: var(--vx-accent-${s.id}); }`),
  ].join('\n')
}

/** Adds the accent rules to the page once (VxSiteShell calls it). */
export function ensureSiteAccents(doc: Document | undefined = typeof document === 'undefined' ? undefined : document) {
  if (!doc || doc.getElementById('vx-site-accents')) return
  const style = doc.createElement('style')
  style.id = 'vx-site-accents'
  style.textContent = siteAccentCss()
  doc.head.prepend(style) // first, so a site's own CSS can still override it
}
