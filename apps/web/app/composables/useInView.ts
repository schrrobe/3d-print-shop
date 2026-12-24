import type { Ref } from 'vue'

/** Whether `el` is (partly) on screen. Starts true so SSR and no-IO browsers never show off-screen fallbacks. */
export function useInView(el: Ref<HTMLElement | null>) {
  const visible = ref(true)
  let observer: IntersectionObserver | undefined
  // Watch the ref (not onMounted): the element may render after the first mount tick
  watch(el, (node) => {
    observer?.disconnect()
    if (!node || typeof IntersectionObserver === 'undefined') return
    observer = new IntersectionObserver(([entry]) => {
      visible.value = Boolean(entry?.isIntersecting)
    })
    observer.observe(node)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return visible
}
