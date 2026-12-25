<script setup lang="ts">
// The header's links, drawn in both its wide nav and its compact sub-row.
import type { NavItem } from '../../types'
import VxLink from './VxLink.vue'

defineProps<{ nav: NavItem[] }>()
</script>

<template>
  <VxLink
    v-for="item in nav"
    :key="item.label"
    :to="item.to"
    :href="item.href"
    :class="{ 'is-current': item.current }"
    :aria-current="item.current ? 'page' : undefined"
    :external="item.external"
  >{{ item.label }}<span v-if="item.external" class="vx-offsite" aria-hidden="true">↗</span></VxLink>
</template>
