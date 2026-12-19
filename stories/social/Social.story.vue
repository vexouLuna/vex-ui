<script setup lang="ts">
import { ref } from 'vue'
import { VxButton, VxComments, VxFileDrop, VxLikeButton } from '../../src'
import { SocialError, type Social, type SocialComment } from '../../src/social'
import FakeAccount from '../chrome/FakeAccount.vue'
import StoryFrame from '../StoryFrame.vue'

const wait = () => new Promise((r) => setTimeout(r, 400))
const like = ref({ likes: 12, liked: false })
const failing = ref({ likes: 3, liked: false })
async function send(on: boolean) {
  await wait()
  return { likes: on ? 13 : 12, liked: on }
}
async function fail(): Promise<never> {
  await wait()
  throw new SocialError(0, 'unreachable')
}

const user = (id: string, displayName: string, color: string | null) => ({ id, login: displayName.toLowerCase(), displayName, avatar: null, color })
const written = (id: number, who: SocialComment['user'], body: string, hours: number, likes = 0): SocialComment => ({
  id, item: '1', user: who, body, likes, liked: false, canDelete: who.id === '1', createdAt: new Date(Date.now() - hours * 3_600_000).toISOString(),
})
/** A stand-in for createSocial(), keeping everything in memory. */
function fake(items: SocialComment[]): Social {
  let next = 100
  return {
    enabled: true,
    item: async () => ({ likes: 0, liked: false, comments: items.length }),
    like: (_item, on) => send(on),
    myLikes: async () => [],
    comments: async (_item, cursor) => (cursor ? { items: items.slice(3), cursor: null } : { items: items.slice(0, 3), cursor: items.length > 3 ? 'more' : null }),
    async comment(_item, body) {
      await wait()
      return written(next++, user('1', 'vexouluna', '#9146FF'), body, 0)
    },
    likeComment: async (_id, on) => ({ likes: on ? 1 : 0, liked: on }),
    deleteComment: wait as () => Promise<never>,
  }
}
const some = fake([
  written(4, user('2', 'Rayne', '#FF7F50'), 'look at those beans 🐾', 0.1, 4),
  written(3, user('1', 'vexouluna', '#9146FF'), 'she slept like this for three hours\nand then yelled at me', 2),
  written(2, user('3', 'a_very_long_twitch_name_25', '#0000FF'), 'Averyveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryverylongword', 30),
  written(1, user('4', 'Bex', null), 'first!', 50),
])
const none = fake([])
const picked = ref('')
</script>

<template>
  <Story title="Likes and comments" group="social">
    <Variant title="Like button">
      <StoryFrame site="cats">
        <div class="story-row">
          <VxLikeButton v-model="like" :send="send" what="this photo" />
          <VxLikeButton v-model="like" :send="send" what="this photo" size="sm" />
          <VxLikeButton v-model="failing" :send="fail" what="this photo (fails)" />
        </div>
      </StoryFrame>
    </Variant>
    <Variant title="Comments: signed in">
      <StoryFrame site="cats"><FakeAccount signed-in><VxComments :social="some" item="1" /></FakeAccount></StoryFrame>
    </Variant>
    <Variant title="Comments: signed out">
      <StoryFrame site="cats"><FakeAccount><VxComments :social="some" item="1" /></FakeAccount></StoryFrame>
    </Variant>
    <Variant title="Comments: none yet">
      <StoryFrame site="cats"><FakeAccount><VxComments :social="none" item="1" /></FakeAccount></StoryFrame>
    </Variant>
    <Variant title="Comments: the whole site, moderating">
      <StoryFrame site="cats">
        <FakeAccount signed-in>
          <VxComments :social="some"><template #actions><VxButton size="sm" variant="ghost">Block</VxButton></template></VxComments>
        </FakeAccount>
      </StoryFrame>
    </Variant>
    <Variant title="File drop">
      <StoryFrame site="cats">
        <VxFileDrop accept="image/jpeg,image/png" multiple label="Drop photos here, or click to choose" help="JPEG or PNG" @files="picked = $event.map((f) => f.name).join(', ')" />
        <p class="vx-muted">{{ picked }}</p>
      </StoryFrame>
    </Variant>
  </Story>
</template>
