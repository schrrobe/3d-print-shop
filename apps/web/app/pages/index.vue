<script setup lang="ts">
import { formatCents } from '@print-shop/utils'
import type { Locale } from '@print-shop/types'

const { t, locale } = useI18n()
const localePath = useLocalePath()

const [{ data: caliberData }, { data: productData }, { data: colorData }] = await Promise.all([
  useCalibers(),
  useProducts(),
  useColors(),
])

useSeo({
  title: () => t('seo.home.title'),
  description: () => t('seo.home.description'),
  fullTitle: true,
})

const calibers = computed(() => caliberData.value?.calibers ?? [])
const products = computed(() => productData.value?.products ?? [])
const colors = computed(() => colorData.value?.colors ?? [])
const families = computed(() => groupFamilies(products.value, locale.value))

// shortcut: hand-picked common calibers by slug (prod sortOrders are all 0); move to admin data once sales show the real top 8
const FEATURED = ['9mm', '45-acp', '357-mag', '22lr', '223', '308', '6-5-creedmoor', '7-62x39']
const chosen = ref(
  (calibers.value.find((c) => c.slug === FEATURED[0]) ?? calibers.value[0])?.slug ?? '',
)
const chosenCaliber = computed(() => calibers.value.find((c) => c.slug === chosen.value))
const productsLink = computed(() =>
  localePath({ path: '/products', query: chosen.value ? { caliber: chosen.value } : {} }),
)

const chosenFamilies = computed(() =>
  families.value.filter((f) => f.lead.calibers?.some((c) => c.slug === chosen.value)),
)
const chosenSizes = computed(() => [
  ...new Set(
    chosenFamilies.value.flatMap((f) => f.products.map((p) => p.capacity)).filter(Boolean),
  ),
])
const chosenFrom = computed(() => {
  const prices = chosenFamilies.value.map((f) => f.fromPriceCents)
  return prices.length ? formatCents(Math.min(...prices), locale.value as Locale) : null
})
const targetSublabel = computed(() =>
  chosenSizes.value.length
    ? t('shop.product.sizesShort', { sizes: chosenSizes.value.join(' / ') })
    : '',
)

const steps = ['caliber', 'colors', 'print'] as const

// The picker sits below the CTA on mobile: once a chip far down is tapped the CTA is off screen and
// the tap looks dead, so a bar repeats the CTA while the reader is in the picker (never over the footer).
const heroCta = ref<HTMLElement | null>(null)
const heroCtaVisible = useInView(heroCta)
const picker = ref<HTMLElement | null>(null)
const pickerVisible = useInView(picker)
const picked = ref(false)
// Keyboard picks change the value; a tap on the already chosen chip does not, so count chip clicks too
watch(chosen, () => (picked.value = true))
function onPickerClick(event: MouseEvent) {
  if ((event.target as Element | null)?.closest('[data-caliber]')) picked.value = true
}
</script>

<template>
  <div>
    <!-- First viewport: the target -->
    <section
      class="kb-wrap grid gap-5 pb-14 pt-6 md:grid-cols-[1fr_minmax(0,34rem)] md:grid-rows-[auto_auto_auto_1fr] md:gap-x-12 md:gap-y-6 md:pb-20 md:pt-14"
      data-testid="hero"
    >
      <h1
        class="kb-display text-[3rem] sm:text-[4.5rem] md:col-start-1 md:row-start-1 md:self-end lg:text-[5.75rem]"
        data-testid="animated-headline"
      >
        {{ t('shop.home.title') }}
      </h1>

      <!-- Mobile order: lead, target, CTA, then the picker; md+ places everything on the grid -->
      <p class="max-w-[34ch] text-[1.125rem] text-ink-2 md:col-start-1 md:row-start-2">
        {{ t('shop.home.lead') }}
      </p>

      <!-- Duplicate of the CTA for pointer users who tap the target; the CTA is the accessible link -->
      <NuxtLink
        :to="productsLink"
        tabindex="-1"
        aria-hidden="true"
        class="mx-auto block w-full max-w-[15rem] sm:max-w-[24rem] md:col-start-2 md:row-span-4 md:row-start-1 md:max-w-none md:self-center"
        data-testid="hero-target"
      >
        <ShopTarget :label="chosenCaliber?.name ?? 'kaliberbox'" :sublabel="targetSublabel" />
      </NuxtLink>

      <div
        ref="heroCta"
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5 md:col-start-1 md:row-start-4 md:self-start"
      >
        <NuxtLink
          :to="productsLink"
          class="kb-btn kb-btn-hit w-full text-[1.0625rem] sm:w-auto"
          data-testid="hero-cta-products"
        >
          {{
            chosenCaliber
              ? t('shop.home.cta', { caliber: chosenCaliber.name })
              : t('shop.home.ctaAll')
          }}
          <ShopIcon name="arrow-right" />
        </NuxtLink>
        <p v-if="chosenFrom" class="kb-num text-ink-2" aria-live="polite">
          {{ t('shop.product.fromPrice', { price: chosenFrom }) }}
        </p>
      </div>

      <div
        v-if="calibers.length"
        ref="picker"
        class="md:col-start-1 md:row-start-3 md:max-w-[36rem]"
        @click="onPickerClick"
      >
        <ShopCaliberPicker
          v-model="chosen"
          :calibers="calibers"
          :legend="t('shop.home.pickLegend')"
          :featured="FEATURED"
        />
      </div>
    </section>

    <!-- How it works: three entries in a ruled register -->
    <section class="border-y border-rule bg-paper-raised" aria-labelledby="how-title">
      <div class="kb-wrap py-14 md:py-20">
        <h2 id="how-title" class="kb-heading text-[2rem] md:text-[2.75rem]">
          {{ t('shop.home.howTitle') }}
        </h2>
        <ol class="mt-8 grid border-t border-ink md:grid-cols-3">
          <li
            v-for="(step, i) in steps"
            :key="step"
            class="grid grid-cols-[3rem_1fr] content-start gap-x-4 border-b border-rule py-6 md:grid-cols-1 md:border-b-0 md:border-r md:px-6 md:py-8 md:first:pl-0 md:last:border-r-0"
          >
            <span class="kb-display text-[2.5rem] text-hit md:text-[3.5rem]" aria-hidden="true">{{
              i + 1
            }}</span>
            <div class="md:mt-4">
              <h3 class="text-[1.25rem] font-bold">{{ t(`shop.home.steps.${step}.title`) }}</h3>
              <p class="mt-1 max-w-[38ch] text-ink-2">{{ t(`shop.home.steps.${step}.text`) }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- All boxes -->
    <section class="kb-wrap py-14 md:py-20" aria-labelledby="boxes-title">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 id="boxes-title" class="kb-heading text-[2rem] md:text-[2.75rem]">
          {{ t('shop.home.boxesTitle') }}
        </h2>
        <NuxtLink :to="localePath('/products')" class="kb-btn kb-btn-quiet">
          {{ t('shop.home.boxesAll') }}
        </NuxtLink>
      </div>
      <ul class="mt-6 divide-y divide-rule border-y border-ink" data-testid="home-products">
        <li v-for="family in families" :key="family.key">
          <ShopProductRow :family="family" :colors="colors" heading-level="h3" />
        </li>
      </ul>
    </section>

    <ShopStickyBar :show="picked && pickerVisible && !heroCtaVisible" data-testid="caliber-bar">
      <p v-if="chosenFrom" class="kb-num min-w-0 flex-1 truncate text-on-mirror-2">
        {{ t('shop.product.fromPrice', { price: chosenFrom }) }}
      </p>
      <NuxtLink
        :to="productsLink"
        class="kb-btn kb-btn-hit ml-auto shrink-0"
        data-testid="caliber-bar-cta"
      >
        {{
          chosenCaliber
            ? t('shop.home.cta', { caliber: chosenCaliber.name })
            : t('shop.home.ctaAll')
        }}
        <ShopIcon name="arrow-right" />
      </NuxtLink>
    </ShopStickyBar>

    <!-- Storage notice -->
    <section class="kb-wrap py-14 md:py-16">
      <ShopLegalNotice />
    </section>
  </div>
</template>
