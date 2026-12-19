<script setup lang="ts">
// The comments on one item: a box to write in (or a sign-in button), then the comments, newest first.
//   <VxComments :social="social" item="42" @added="n++" @removed="n--" />
// Without `item`: every comment on the site, for a moderator, with no box. `#actions="{ comment }"` adds to a comment's
// own buttons.
// `social` comes from createSocial() in `@vex/ui/social`; who is signed in from the installed Account.
import { computed, ref, watch } from 'vue'
import { useAccount } from '../../account'
import { useNow } from '../../composables/useNow'
import { useToast } from '../../composables/useToast'
import { COMMENT_MAX, type Social, type SocialComment } from '../../social'
import { readableOnBlack } from '../../utils/color'
import { timeAgo } from '../../utils/time'
import VxButton from '../controls/VxButton.vue'
import VxTextarea from '../controls/VxTextarea.vue'
import VxAvatar from '../data/VxAvatar.vue'
import VxLoadState from '../feedback/VxLoadState.vue'
import VxConfirm from '../overlays/VxConfirm.vue'
import VxLikeButton from './VxLikeButton.vue'

const props = defineProps<{ social: Social; item?: string }>()
const emit = defineEmits<{ added: [comment: SocialComment]; removed: [id: number] }>()

const account = useAccount()
const { show } = useToast()
const now = useNow(30_000)

const items = ref<SocialComment[]>([])
const cursor = ref<string | null>(null)
const loaded = ref(false)
const error = ref<unknown>(null)
const loadingMore = ref(false)
let ctrl: AbortController | null = null

async function load(more = false) {
  ctrl?.abort()
  const own = (ctrl = new AbortController())
  loadingMore.value = more
  error.value = null
  try {
    const page = await props.social.comments(props.item ?? null, more ? cursor.value : null, own.signal)
    if (own.signal.aborted) return
    // One posted since the last page was read is here already.
    const known = new Set(more ? items.value.map((c) => c.id) : [])
    items.value = more ? [...items.value, ...page.items.filter((c) => !known.has(c.id))] : page.items
    cursor.value = page.cursor
    loaded.value = true
  } catch (e) {
    if (own.signal.aborted) return
    if (more) show(words(e), { kind: 'error' })
    else error.value = e
  } finally {
    if (ctrl === own) loadingMore.value = false
  }
}

const words = (e: unknown) => (e instanceof Error ? e.message : String(e))

const draft = ref('')
const sending = ref(false)
const left = computed(() => COMMENT_MAX - [...draft.value.trim()].length) // code points, as the server counts
const canSend = computed(() => draft.value.trim() !== '' && left.value >= 0)

async function post() {
  const item = props.item
  if (item === undefined || !canSend.value || sending.value) return
  sending.value = true
  try {
    const made = await props.social.comment(item, draft.value)
    if (item !== props.item) return
    items.value = [made, ...items.value]
    draft.value = ''
    emit('added', made)
  } catch (e) {
    show(words(e), { kind: 'error' }) // the text stays, to try again
  } finally {
    sending.value = false
  }
}

const removing = ref<SocialComment | null>(null)
const confirming = ref(false)
const deleting = ref(false)
function ask(comment: SocialComment) {
  removing.value = comment
  confirming.value = true
}
async function remove() {
  const id = removing.value!.id
  deleting.value = true
  try {
    await props.social.deleteComment(id)
    items.value = items.value.filter((c) => c.id !== id)
    confirming.value = false
    emit('removed', id)
  } catch (e) {
    show(words(e), { kind: 'error' })
  } finally {
    deleting.value = false
  }
}

const nameColor = (c: SocialComment) => (c.user.color ? readableOnBlack(c.user.color) : undefined)
const update = (i: number, c: SocialComment) => (items.value[i] = c)

// Again for another item, and when someone signs in or out: "liked" and "can delete" are theirs. Not before the
// account has answered, or the first load would be thrown away.
watch(
  [() => props.item, () => account.ready.value, () => account.user.value?.id],
  ([item, ready], [oldItem]) => {
    if (item !== oldItem) {
      ctrl?.abort()
      items.value = []
      loaded.value = false
      draft.value = ''
    }
    if (ready && props.social.enabled) void load()
  },
  { immediate: true },
)
</script>

<template>
  <div class="vx-comments">
    <form v-if="item !== undefined && account.user.value" class="vx-comment-form" @submit.prevent="post">
      <VxTextarea
        v-model="draft"
        :rows="2"
        placeholder="Write a comment"
        aria-label="Write a comment"
        :invalid="left < 0"
        :disabled="sending"
        @keydown.ctrl.enter.prevent="post"
        @keydown.meta.enter.prevent="post"
      />
      <div class="vx-comment-send">
        <span v-if="left <= 50" class="vx-comment-left" :class="{ 'is-over': left < 0 }" role="status">
          {{ left >= 0 ? `${left} left` : `${-left} too many` }}
        </span>
        <VxButton type="submit" variant="primary" :disabled="!canSend" :loading="sending">Post</VxButton>
      </div>
    </form>
    <div v-else-if="item !== undefined && account.enabled && account.ready.value" class="vx-comment-signin">
      <VxButton @click="account.signIn()">Sign in with Twitch to comment</VxButton>
    </div>

    <VxLoadState
      v-if="social.enabled"
      :error="error"
      :stale="loaded"
      :loading="!loaded"
      :empty="!items.length"
      error-title="Couldn't load the comments"
      empty-title="No comments yet"
      :rows="2"
      row-height="52px"
      @retry="load()"
    >
      <ul class="vx-comment-list" role="list">
        <li v-for="(c, i) in items" :key="c.id" class="vx-comment">
          <VxAvatar :src="c.user.avatar ?? undefined" :name="c.user.displayName" :size="32" />
          <div class="vx-comment-main">
            <div class="vx-comment-head">
              <a class="vx-comment-name" :href="`https://www.twitch.tv/${c.user.login}`" target="_blank" rel="noopener" :style="{ color: nameColor(c) }">{{ c.user.displayName }}</a>
              <time :datetime="c.createdAt" :title="new Date(c.createdAt).toLocaleString()">{{ timeAgo(c.createdAt, Math.max(now, Date.parse(c.createdAt))) }}</time>
            </div>
            <p class="vx-comment-body">{{ c.body }}</p>
            <div class="vx-comment-actions">
              <VxLikeButton
                :model-value="c"
                size="sm"
                :what="`${c.user.displayName}'s comment`"
                :send="(on) => social.likeComment(c.id, on)"
                @update:model-value="update(i, $event as SocialComment)"
              />
              <VxButton v-if="c.canDelete" size="sm" variant="ghost" :aria-label="`Delete ${c.user.displayName}'s comment`" @click="ask(c)">Delete</VxButton>
              <slot name="actions" :comment="c" />
            </div>
          </div>
        </li>
      </ul>
      <VxButton v-if="cursor" block :loading="loadingMore" @click="load(true)">Older comments</VxButton>
    </VxLoadState>

    <VxConfirm v-model:open="confirming" title="Delete this comment?" confirm-label="Delete" tone="danger" :loading="deleting" @confirm="remove">
      It goes with its likes. This can't be undone.
    </VxConfirm>
  </div>
</template>
