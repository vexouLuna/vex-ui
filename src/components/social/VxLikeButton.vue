<script setup lang="ts">
// A heart and how many. It changes at once, then takes the server's answer; a like that fails goes back with a toast.
//   <VxLikeButton v-model="photo" :send="(on) => social.like('42', on)" />
// `send` (see `@vex/ui/social`) tells the server and gives the new state. `what` names the thing for screen readers.
import { ref } from 'vue'
import { useToast } from '../../composables/useToast'
import type { LikeState } from '../../social'
import VxIcon from '../controls/VxIcon.vue'

const props = withDefaults(
  defineProps<{ send: (on: boolean) => Promise<LikeState>; what?: string; size?: 'md' | 'sm'; disabled?: boolean }>(),
  { what: 'this', size: 'md', disabled: false },
)
const state = defineModel<LikeState>({ required: true })
const { show } = useToast()
const busy = ref(false)

async function toggle() {
  if (busy.value) return // not `disabled`, which would drop keyboard focus
  const before = state.value
  const on = !before.liked
  busy.value = true
  // Merged into what's there, so the model may be a whole photo or comment.
  state.value = { ...before, liked: on, likes: Math.max(0, before.likes + (on ? 1 : -1)) }
  try {
    const { likes, liked } = await props.send(on)
    state.value = { ...state.value, likes, liked }
  } catch (e) {
    state.value = { ...state.value, likes: before.likes, liked: before.liked }
    show(e instanceof Error ? e.message : "Couldn't save that like.", { kind: 'error' })
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <button
    type="button"
    class="vx-btn is-ghost vx-like"
    :class="{ 'is-sm': size === 'sm', 'is-liked': state.liked }"
    :disabled="disabled"
    :aria-pressed="state.liked"
    :aria-label="`Like ${what}, ${state.likes} ${state.likes === 1 ? 'like' : 'likes'}`"
    @click="toggle"
  >
    <VxIcon :name="state.liked ? 'heart-full' : 'heart'" :size="size === 'sm' ? 14 : 18" />
    <span class="vx-like-count">{{ state.likes }}</span>
  </button>
</template>
