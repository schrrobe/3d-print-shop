<script setup lang="ts">
/** Bar pinned to the bottom edge; slides in while `show` is true, except over the site footer (legal links). */
defineOptions({ inheritAttrs: false })
defineProps<{ show: boolean }>()

const footer = ref<HTMLElement | null>(null)
onMounted(() => (footer.value = document.querySelector('[data-testid="site-footer"]')))
const footerVisible = useInView(footer)
</script>

<template>
  <Transition name="kb-bar">
    <div
      v-if="show && !(footer && footerVisible)"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-on-mirror/20 bg-mirror pb-[env(safe-area-inset-bottom)] text-on-mirror"
      v-bind="$attrs"
    >
      <div class="kb-wrap flex items-center gap-3 py-3">
        <slot />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.kb-bar-enter-active,
.kb-bar-leave-active {
  transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
}
.kb-bar-enter-from,
.kb-bar-leave-to {
  transform: translateY(100%);
}
</style>
