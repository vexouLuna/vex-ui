// `@vex/ui/social`: likes and comments on a site's items, from vex-auth. Liking needs no account (vex-auth
// remembers the browser in a cookie); commenting does.
//
//   const social = createSocial(useAccount(), 'cats')   // the site's name in vex-auth
//   const state = await social.item('42')
//   <VxLikeButton v-model="state" :send="(on) => social.like('42', on)" />
//   <VxComments :social="social" item="42" />
import type { Account, AuthUser } from './account'

export interface LikeState {
  likes: number
  /** By the user, or by this browser when signed out. */
  liked: boolean
}

export interface ItemSocial extends LikeState {
  comments: number
}

export interface SocialComment extends LikeState {
  id: number
  /** What it's on, by the site's name for it. */
  item: string
  user: AuthUser
  /** Plain text. */
  body: string
  /** ISO 8601 UTC. */
  createdAt: string
  canDelete: boolean
}

export interface CommentsPage {
  items: SocialComment[]
  /** Pass to comments() for the next, older page; null on the last. */
  cursor: string | null
}

export interface Social {
  /** False when sign-in is off for the site (no vex-auth): nothing here works then. */
  readonly enabled: boolean
  item(item: string, signal?: AbortSignal): Promise<ItemSocial>
  like(item: string, on: boolean): Promise<LikeState>
  /** Every item the user, or this browser, liked; newest first. */
  myLikes(signal?: AbortSignal): Promise<string[]>
  /** One item's comments, or with null the whole site's. Newest first. */
  comments(item: string | null, cursor?: string | null, signal?: AbortSignal): Promise<CommentsPage>
  comment(item: string, body: string): Promise<SocialComment>
  likeComment(id: number, on: boolean): Promise<LikeState>
  deleteComment(id: number): Promise<void>
}

/** The longest comment vex-auth takes, in characters (code points). */
export const COMMENT_MAX = 500

/** A refusal. `message` is for people; `code` is vex-auth's, or 'unreachable'. */
export class SocialError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(MESSAGES[code] ?? `Something went wrong (${status}). Try again.`)
    this.name = 'SocialError'
  }
}

const MESSAGES: Record<string, string> = {
  unreachable: "Couldn't reach the server. Try again.",
  rate_limited: "That's a lot at once. Wait a minute, then try again.",
  signed_out: 'You were signed out. Sign in and try again.',
  csrf: 'Your sign-in changed. Reload the page and try again.',
  forbidden: "You can't do that.",
  comments_blocked: "You can't comment on this site.",
  not_found: "That isn't there any more.",
  invalid: "That comment can't be posted as it is.",
}

interface CommentWire {
  id: number
  item: string
  user: { id: string; login: string; display_name: string; avatar: string | null; color: string | null }
  body: string
  created_at: string
  likes: number
  liked: boolean
  can_delete: boolean
}

const toComment = (c: CommentWire): SocialComment => ({
  id: c.id,
  item: c.item,
  user: { id: c.user.id, login: c.user.login, displayName: c.user.display_name || c.user.login, avatar: c.user.avatar, color: c.user.color },
  body: c.body,
  createdAt: c.created_at,
  likes: c.likes,
  liked: c.liked,
  canDelete: c.can_delete,
})

export function createSocial(account: Account, site: string): Social {
  async function call(path: string, init: RequestInit = {}): Promise<Response> {
    try {
      return await account.request(path, init)
    } catch (e) {
      if (init.signal?.aborted) throw e
      throw new SocialError(0, 'unreachable')
    }
  }

  async function codeOf(res: Response): Promise<string> {
    try {
      return String((await res.json()).code)
    } catch {
      return 'error'
    }
  }

  async function read<T>(path: string, signal?: AbortSignal): Promise<T> {
    const res = await call(path, { signal })
    if (!res.ok) throw new SocialError(res.status, await codeOf(res))
    return res.json() as Promise<T>
  }

  async function write(path: string, method: string, body?: unknown): Promise<Response> {
    const init: RequestInit = { method }
    if (body !== undefined) {
      init.body = JSON.stringify(body)
      init.headers = { 'Content-Type': 'application/json' }
    }
    if (!account.ready.value) await account.refresh() // a session's write needs its CSRF token
    let res = await call(path, init)
    if (res.ok) return res
    let code = await codeOf(res)
    if (code === 'csrf') {
      // Signed in from another tab since this one last asked: learn the new token and try once more.
      await account.refresh()
      res = await call(path, init)
      if (res.ok) return res
      code = await codeOf(res)
    }
    if (code === 'signed_out') void account.refresh()
    throw new SocialError(res.status, code)
  }

  const at = (kind: string, item?: string) => `/v2/${kind}/${encodeURIComponent(site)}${item === undefined ? '' : `/${encodeURIComponent(item)}`}`
  const withCursor = (path: string, cursor: string | null | undefined, limit: number) =>
    `${path}?limit=${limit}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`

  return {
    enabled: account.enabled,
    item: (item, signal) => read<ItemSocial>(at('social', item), signal),
    like: async (item, on) => (await write(at('likes', item), on ? 'PUT' : 'DELETE')).json(),
    async myLikes(signal) {
      const found: string[] = []
      let cursor: string | null = null
      do {
        const page: { items: { item: string }[]; next_cursor: string | null } = await read(withCursor(at('likes'), cursor, 500), signal)
        found.push(...page.items.map((i) => i.item))
        cursor = page.next_cursor
      } while (cursor)
      return found
    },
    async comments(item, cursor, signal) {
      const page = await read<{ items: CommentWire[]; next_cursor: string | null }>(withCursor(at('comments', item ?? undefined), cursor, 50), signal)
      return { items: page.items.map(toComment), cursor: page.next_cursor }
    },
    comment: async (item, body) => toComment(await (await write(at('comments', item), 'POST', { body })).json()),
    likeComment: async (id, on) => (await write(`/v2/comments/${id}/like`, on ? 'PUT' : 'DELETE')).json(),
    async deleteComment(id) {
      await write(`/v2/comments/${id}`, 'DELETE')
    },
  }
}
