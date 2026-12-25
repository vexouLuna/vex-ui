<script setup lang="ts">
import { computed } from 'vue'
import { clamp } from '../../utils/number'

const props = withDefaults(defineProps<{ value: number; max?: number; label?: string }>(), { max: 100 })
const pct = computed(() => clamp((props.value / props.max) * 100, 0, 100))
</script>

<template>
  <div class="vx-progress" role="progressbar" :aria-valuenow="value" aria-valuemin="0" :aria-valuemax="max" :aria-label="label">
    <span :style="{ width: `${pct}%` }"></span>
  </div>
</template>
