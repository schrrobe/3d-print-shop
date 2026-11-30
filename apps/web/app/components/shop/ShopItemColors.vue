<script setup lang="ts">
/** Ordered colours per zone and print name of an order item — customer views. */
defineProps<{
  colors: { slot: string; label: string; name: string; hex: string | null }[]
  personalization?: string | null
}>()
const { t, te, locale } = useI18n()

// Zone labels are German free text per product; other locales get a generic name per slot.
function zoneLabel(c: { slot: string; label: string }) {
  const key = `order.colorZones.${c.slot}`
  return locale.value === 'de' || !te(key) ? c.label : t(key)
}
</script>

<template>
  <ul
    v-if="colors.length || personalization"
    class="mt-xs flex flex-col gap-xs text-caption text-secondary"
    data-testid="order-item-colors"
  >
    <li v-for="c in colors" :key="c.slot" class="flex items-center gap-sm">
      <span
        class="inline-block size-3 shrink-0 rounded-full border border-subtle"
        :style="{ backgroundColor: c.hex ?? 'transparent' }"
      />
      {{ zoneLabel(c) }}: {{ c.name }}
    </li>
    <li v-if="personalization" data-testid="order-item-personalization">
      {{ t('shop.product.personalization.line', { name: personalization }) }}
    </li>
  </ul>
</template>
