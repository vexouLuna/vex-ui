import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { ACCOUNT_KEY, createAccount } from '../src/account'
import VxFileDrop from '../src/components/controls/VxFileDrop.vue'
import VxComments from '../src/components/social/VxComments.vue'
import VxLikeButton from '../src/components/social/VxLikeButton.vue'
import { useToast } from '../src/composables/useToast'
import { createSocial, SocialError, type LikeState } from '../src/social'

const ME = { id: '1', login: 'vex', display_name: 'Vex', avatar: null, color: null, csrf: 'new' }
const wire = (id: number, body = `c${id}`, can_delete = false) => ({
  id,
  item: '1',
  user: { id: '2', login: 'bob', display_name: 'Bob', avatar: null, color: '#0000FF' },
  body,
  created_at: '2026-12-19T12:00:00Z',
  likes: 0,
  liked: false,
  can_delete,
})
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })

/** An account whose service answers "METHOD /path" from `routes`; signed in when there is a `/v2/me`. */
function service(routes: Record<string, (init: RequestInit) => Response>) {
  const calls: string[] = []
  const account = createAccount({
    authBase: 'https://auth.test',
    fetch: async (url, init = {}) => {
      const key = `${init.method ?? 'GET'} ${String(url).replace('https://auth.test', '')}`
      calls.push(key)
      return routes[key]?.(init) ?? json(key === 'GET /v2/me' ? 401 : 404, { code: key === 'GET /v2/me' ? 'signed_out' : 'not_found' })
    },
    navigate: () => {},
  })
  return { account, calls, social: createSocial(account, 'cats') }
}

const { toasts, dismiss } = useToast()
afterEach(() => {
  for (const t of [...toasts.value]) dismiss(t.id)
  document.body.innerHTML = ''
})

describe('createSocial', () => {
  it('reads every page of my likes', async () => {
    const { social } = service({
      'GET /v2/likes/cats?limit=500': () => json(200, { items: [{ item: '3' }, { item: '2' }], next_cursor: 'a b' }),
      'GET /v2/likes/cats?limit=500&cursor=a%20b': () => json(200, { items: [{ item: '1' }], next_cursor: null }),
    })
    expect(await social.myLikes()).toEqual(['3', '2', '1'])
  })

  it('asks who is signed in before a write, and again when the token is out of date', async () => {
    let token = 'old'
    const { social, calls } = service({
      'GET /v2/me': () => json(200, { ...ME, csrf: token }),
      'PUT /v2/likes/cats/1': (init) => {
        const ok = new Headers(init.headers).get('X-CSRF-Token') === 'new'
        token = 'new'
        return ok ? json(200, { likes: 1, liked: true }) : json(403, { code: 'csrf' })
      },
    })
    expect(await social.like('1', true)).toEqual({ likes: 1, liked: true })
    expect(calls).toEqual(['GET /v2/me', 'PUT /v2/likes/cats/1', 'GET /v2/me', 'PUT /v2/likes/cats/1'])
  })

  it('says what went wrong in words', async () => {
    const { social } = service({ 'PUT /v2/likes/cats/1': () => json(429, { code: 'rate_limited' }) })
    const failed = await social.like('1', true).catch((e) => e)
    expect(failed).toBeInstanceOf(SocialError)
    expect(failed).toMatchObject({ status: 429, code: 'rate_limited', message: expect.stringContaining('Wait a minute') })
  })
})

describe('VxLikeButton', () => {
  function button(send: (on: boolean) => Promise<LikeState>, start: LikeState = { likes: 4, liked: false }) {
    const w = mount(VxLikeButton, {
      props: { modelValue: start, send, 'onUpdate:modelValue': (v: LikeState) => void w.setProps({ modelValue: v }) },
    })
    return w
  }

  it('changes at once, ignores clicks meanwhile, then takes the answer and keeps the other fields', async () => {
    let answer!: (s: LikeState) => void
    const send = vi.fn(() => new Promise<LikeState>((r) => (answer = r)))
    const w = button(send, { likes: 4, liked: false, id: 9 } as LikeState)
    await w.trigger('click')
    await w.trigger('click')
    expect(send).toHaveBeenCalledExactlyOnceWith(true)
    expect(w.text()).toBe('5')
    expect(w.attributes('aria-pressed')).toBe('true')
    answer({ likes: 7, liked: true })
    await flushPromises()
    expect(w.props('modelValue')).toEqual({ likes: 7, liked: true, id: 9 })
    expect(w.attributes('aria-label')).toBe('Like this, 7 likes')
  })

  it('goes back with a toast when it fails', async () => {
    const w = button(() => Promise.reject(new SocialError(0, 'unreachable')), { likes: 1, liked: true })
    await w.trigger('click')
    await flushPromises()
    expect(w.props('modelValue')).toEqual({ likes: 1, liked: true })
    expect(toasts.value.map((t) => t.kind)).toEqual(['error'])
  })
})

describe('VxComments', () => {
  const FIRST = 'GET /v2/comments/cats/1?limit=50'

  async function comments(routes: Parameters<typeof service>[0]) {
    const s = service(routes)
    const w = mount(VxComments, { props: { social: s.social, item: '1' }, global: { provide: { [ACCOUNT_KEY as symbol]: s.account } }, attachTo: document.body })
    await s.account.refresh()
    await flushPromises()
    return { ...s, w }
  }

  it('signed out: shows the comments as text and offers the sign-in', async () => {
    const { w, calls } = await comments({ [FIRST]: () => json(200, { items: [wire(1, '<b>hi</b>')], next_cursor: null }) })
    expect(w.find('.vx-comment-body').text()).toBe('<b>hi</b>')
    expect(w.find('textarea').exists()).toBe(false)
    expect(w.text()).toContain('Sign in with Twitch to comment')
    expect(calls.filter((c) => c === FIRST)).toHaveLength(1)
  })

  it('posts, and keeps the text when that fails', async () => {
    let ok = false
    const { w } = await comments({
      'GET /v2/me': () => json(200, ME),
      [FIRST]: () => json(200, { items: [wire(1)], next_cursor: null }),
      'POST /v2/comments/cats/1': (init) => (ok ? json(201, wire(2, JSON.parse(String(init.body)).body, true)) : json(429, { code: 'rate_limited' })),
    })
    await w.find('textarea').setValue('nice cat')
    await w.find('form').trigger('submit')
    await flushPromises()
    expect(w.find('textarea').element.value).toBe('nice cat')
    ok = true
    await w.find('form').trigger('submit')
    await flushPromises()
    expect(w.findAll('.vx-comment-body').map((b) => b.text())).toEqual(['nice cat', 'c1'])
    expect(w.find('textarea').element.value).toBe('')
    expect(w.emitted('added')).toHaveLength(1)
  })

  it('counts an emoji as one character and refuses one too many', async () => {
    const { w } = await comments({ 'GET /v2/me': () => json(200, ME), [FIRST]: () => json(200, { items: [], next_cursor: null }) })
    await w.find('textarea').setValue('🐈'.repeat(500))
    expect(w.find('.vx-comment-left').text()).toBe('0 left')
    expect(w.find('button[type=submit]').attributes('disabled')).toBeUndefined()
    await w.find('textarea').setValue('🐈'.repeat(501))
    expect(w.find('button[type=submit]').attributes('disabled')).toBeDefined()
  })

  it('loads older ones without repeating any, and likes and deletes one', async () => {
    const { w } = await comments({
      [FIRST]: () => json(200, { items: [wire(3), wire(2)], next_cursor: 'x' }),
      [`${FIRST}&cursor=x`]: () => json(200, { items: [wire(2), wire(1, 'c1', true)], next_cursor: null }),
      'PUT /v2/comments/1/like': () => json(200, { likes: 1, liked: true }),
      'DELETE /v2/comments/1': () => new Response(null, { status: 204 }),
    })
    await w.findAll('button').find((b) => b.text() === 'Older comments')!.trigger('click')
    await flushPromises()
    expect(w.findAll('.vx-comment-body').map((b) => b.text())).toEqual(['c3', 'c2', 'c1'])
    const last = w.findAll('.vx-comment')[2]!
    await last.find('.vx-like').trigger('click')
    await flushPromises()
    expect(last.find('.vx-like').text()).toBe('1')
    await last.findAll('button').find((b) => b.text() === 'Delete')!.trigger('click')
    await nextTick()
    ;[...document.querySelectorAll<HTMLButtonElement>('.is-danger-solid')].at(-1)!.click()
    await flushPromises()
    expect(w.findAll('.vx-comment')).toHaveLength(2)
    expect(w.emitted('removed')).toEqual([[1]])
  })

  it('lists the whole site without a box to write in', async () => {
    const s = service({
      'GET /v2/me': () => json(200, ME),
      'GET /v2/comments/cats?limit=50': () => json(200, { items: [wire(1)], next_cursor: null }),
    })
    const w = mount(VxComments, {
      props: { social: s.social },
      slots: { actions: ({ comment }) => `on ${comment.item}` },
      global: { provide: { [ACCOUNT_KEY as symbol]: s.account } },
    })
    await s.account.refresh()
    await flushPromises()
    expect(w.find('form').exists()).toBe(false)
    expect(w.find('.vx-comment-actions').text()).toContain('on 1')
  })

  it('shows a failed load with a way to try again', async () => {
    let up = false
    const { w } = await comments({ [FIRST]: () => (up ? json(200, { items: [], next_cursor: null }) : json(500, {})) })
    expect(w.text()).toContain("Couldn't load the comments")
    up = true
    await w.findAll('button').find((b) => b.text() === 'Try again')!.trigger('click')
    await flushPromises()
    expect(w.text()).toContain('No comments yet')
  })
})

describe('VxFileDrop', () => {
  const file = (name: string, type: string) => new File(['x'], name, { type })
  // happy-dom's own DragEvent has a read-only dataTransfer.
  async function drop(w: VueWrapper, files: File[]) {
    w.element.dispatchEvent(Object.assign(new Event('drop', { cancelable: true }), { dataTransfer: { files } }))
    await nextTick()
  }
  it('sorts dropped files by accept', async () => {
    const w = mount(VxFileDrop, { props: { accept: 'image/jpeg, .PNG', multiple: true } })
    const files = [file('a.jpg', 'image/jpeg'), file('b.png', ''), file('c.txt', 'text/plain')]
    await drop(w, files)
    const names = (event: string) => (w.emitted(event)?.[0]?.[0] as File[]).map((f) => f.name)
    expect(names('files')).toEqual(['a.jpg', 'b.png'])
    expect(names('rejected')).toEqual(['c.txt'])
  })

  it('takes nothing while disabled', async () => {
    const w = mount(VxFileDrop, { props: { disabled: true } })
    await drop(w, [file('a.jpg', 'image/jpeg')])
    expect(w.emitted()).not.toHaveProperty('files')
  })
})
