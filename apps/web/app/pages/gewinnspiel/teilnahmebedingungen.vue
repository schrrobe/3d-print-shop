<script setup lang="ts">
import { isContestClosed } from '@print-shop/utils'

const { t } = useI18n()
const localePath = useLocalePath()
const document = useLegalDocument('contest')
const closed = isContestClosed()

useSeo({
  title: () => t('legal.contestTitle'),
  description: () => t('seo.legal.contest'),
})
</script>

<template>
  <LegalLocalizedDocument
    v-if="document"
    :title="t('legal.contestTitle')"
    :document="document"
    toc
    data-testid="legal-contest"
  >
    <template #notice>
      <p
        v-if="closed"
        class="rounded-card border border-subtle bg-surface-elevated p-lg font-bold text-primary"
        data-testid="contest-ended"
      >
        {{ t('legal.contestEnded') }}
      </p>
    </template>
    <p>
      <NuxtLink class="underline" :to="localePath('/legal/privacy')">{{
        t('legal.privacyTitle')
      }}</NuxtLink>
      ·
      <NuxtLink class="underline" :to="localePath('/legal/imprint')">{{
        t('legal.imprintTitle')
      }}</NuxtLink>
    </p>
  </LegalLocalizedDocument>
</template>
