<script setup lang="ts">
// A box to drop files on, or click to pick them. Emits what was chosen; keeping, listing and sending the files is the
// page's job. `accept` is the native attribute ("image/jpeg,.png,image/*"); dropped files it doesn't cover are
// emitted apart as `rejected`, since a browser only applies it to the picker.
//   <VxFileDrop accept="image/jpeg,image/png" multiple label="Drop photos here" @files="add" @rejected="warn" />
import { ref } from 'vue'

const props = withDefaults(defineProps<{ accept?: string; multiple?: boolean; label?: string; help?: string; disabled?: boolean }>(), {
  multiple: false,
  label: 'Drop files here, or click to choose',
  disabled: false,
})
const emit = defineEmits<{ files: [files: File[]]; rejected: [files: File[]] }>()
const over = ref(false)

function accepts(file: File): boolean {
  const rules = (props.accept ?? '').split(',').map((r) => r.trim().toLowerCase()).filter(Boolean)
  const type = file.type.toLowerCase()
  return (
    !rules.length ||
    rules.some((r) => (r.startsWith('.') ? file.name.toLowerCase().endsWith(r) : r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r))
  )
}

function take(list: FileList | null | undefined) {
  const all = [...(list ?? [])]
  const good = all.filter(accepts)
  const used = props.multiple ? good : good.slice(0, 1)
  const rest = all.filter((f) => !used.includes(f))
  if (used.length) emit('files', used)
  if (rest.length) emit('rejected', rest)
}

function pick(e: Event) {
  const input = e.target as HTMLInputElement
  take(input.files)
  input.value = '' // so the same file can be picked again
}

// The template prevents the default even when disabled: the browser would leave the page and open the file.
function drop(e: DragEvent) {
  over.value = false
  if (!props.disabled) take(e.dataTransfer?.files)
}
</script>

<template>
  <label class="vx-drop" :class="{ 'is-over': over && !disabled, 'is-disabled': disabled }" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="drop">
    <input type="file" class="vx-sr-only" :accept="accept" :multiple="multiple" :disabled="disabled" @change="pick" />
    <span class="vx-drop-label">{{ label }}</span>
    <span v-if="help" class="vx-drop-help">{{ help }}</span>
  </label>
</template>
