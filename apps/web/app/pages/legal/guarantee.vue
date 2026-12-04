<script setup lang="ts">
import { PsSection } from '@print-shop/ui'

// EU harmonised legal-guarantee notice (Implementing Regulation (EU) 2025/1960)
const { t, locale } = useI18n()
const url = computed(() => t('legalGuarantee.url'))

useSeo({
  title: () => t('footer.guarantee'),
  description: () => t('seo.legal.description'),
})
</script>

<template>
  <PsSection :title="t('footer.guarantee')" heading-level="h1">
    <div class="max-w-[42rem] space-y-xl" data-testid="legal-guarantee">
      <!-- The text below is the equivalent text alternative of the image. -->
      <img
        :src="`/images/legal-guarantee/notice-${locale}.png`"
        :alt="t('footer.guarantee')"
        width="1654"
        height="2339"
        class="h-auto w-full"
      />
      <!-- The QR code in the image is not clickable, so its target is linked here. -->
      <a :href="url" target="_blank" rel="noopener" class="block text-primary underline">
        {{ url.replace('https://', '') }}
      </a>
      <p class="whitespace-pre-line text-body-regular text-secondary">
        {{ t('legalGuarantee.text') }}
      </p>
    </div>
  </PsSection>
</template>
