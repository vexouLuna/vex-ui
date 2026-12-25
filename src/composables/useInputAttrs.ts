import { computed, useAttrs } from 'vue'

/** The attributes meant for the <input> itself: all but class and style, which stay on the wrapper. */
export function useInputAttrs() {
  const attrs = useAttrs()
  const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs
    return rest
  })
  return { attrs, inputAttrs }
}
