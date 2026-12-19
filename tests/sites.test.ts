import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import VxLockup from '../src/components/chrome/VxLockup.vue'
import { SITES, ensureSiteAccents, siteAccentCss, siteInfo, switcherSites, type SiteInfo } from '../src/sites'

describe('the site list', () => {
  it('leaves hidden sites out of the switcher, except on themselves', () => {
    const hidden = SITES.filter((s) => 'hidden' in s && s.hidden).map((s) => s.id)
    expect(switcherSites('root').map((s) => s.id)).not.toContain(hidden[0])
    if (hidden[0]) expect(switcherSites(hidden[0]).map((s) => s.id)).toContain(hidden[0])
  })

  it('generates every accent rule from the list', () => {
    const css = siteAccentCss()
    // Widened: while every entry has an accent, the narrowed type makes the else branch `never`.
    for (const s of SITES as readonly SiteInfo[]) {
      if (s.accent) {
        expect(css).toContain(`--vx-accent-${s.id}: ${s.accent};`)
        expect(css).toContain(`[data-site='${s.id}'] { --vx-accent: var(--vx-accent-${s.id}); }`)
        expect(css).toContain(`.vx-accent-${s.id} {`)
      } else {
        expect(css).not.toContain(`vx-accent-${s.id}`)
      }
    }
  })

  it('adds the rules to a page once', () => {
    ensureSiteAccents()
    ensureSiteAccents()
    expect(document.querySelectorAll('#vx-site-accents')).toHaveLength(1)
  })

  it('finds a site by id', () => {
    expect(siteInfo('vods').host).toBe('vods.vexoul.net')
  })

  it('names a site by its host, not its id', () => {
    expect(mount(VxLockup, { props: { site: 'cats' } }).text()).toBe(siteInfo('cats').host)
    expect(mount(VxLockup, { props: { site: 'root' } }).text()).toBe('vexoul.net')
  })

  it('has keekivods as an outside link, in the switcher', () => {
    const keeki = siteInfo('keekivods')
    expect(keeki).toMatchObject({ host: 'keekivods.vexoul.net', external: true })
    expect(keeki).not.toHaveProperty('hidden')
    expect(keeki.repo).toBeUndefined()
    expect(switcherSites('root').map((s) => s.id)).toContain('keekivods')
    expect(siteAccentCss()).toContain(`--vx-accent-keekivods: ${keeki.accent};`)
  })
})

describe('the accent on <html>, which teleported overlays inherit', () => {
  const root = document.documentElement
  const tokens = readFileSync('src/styles/tokens.css', 'utf8')
  const addCss = (css: string) => {
    const style = document.createElement('style')
    style.textContent = css
    document.head.append(style)
  }
  const accent = () => getComputedStyle(root).getPropertyValue('--vx-accent')

  afterEach(() => {
    document.head.replaceChildren()
    delete root.dataset.site
  })

  it("is the site's, though tokens.css loads after the generated rules", () => {
    ensureSiteAccents()
    addCss(tokens)
    expect(accent()).toBe(siteInfo('root').accent) // no data-site: the default, --vx-info
    for (const s of SITES) {
      root.dataset.site = s.id
      expect(accent()).toBe(s.accent)
    }
  })

  it.each([':root', "[data-site='cats']"])("can be overridden by a site's own %s", (selector) => {
    ensureSiteAccents()
    addCss(tokens)
    addCss(`${selector} { --vx-accent: #123456; }`)
    root.dataset.site = 'cats'
    expect(accent()).toBe('#123456')
  })
})
