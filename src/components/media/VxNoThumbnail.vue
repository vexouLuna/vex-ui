<script lang="ts">
import svg from '../../assets/no-thumbnail.svg?raw'

// Encoded once per module, not once per card.
const src = `data:image/svg+xml,${encodeURIComponent(svg)}`
</script>

<script setup lang="ts">
// The 16:9 stand-in for a stream or VOD with no thumbnail. Drawn as an <img> so its pattern ids can't collide with
// other inline SVGs on the page.
defineProps<{ label?: string }>()
</script>

<template>
  <div class="vx-nothumb" role="img" :aria-label="label ?? 'no thumbnail'">
    <img :src="src" alt="" />
    <span v-if="label">{{ label }}</span>
  </div>
</template>
