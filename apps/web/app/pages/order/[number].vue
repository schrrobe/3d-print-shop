<script setup lang="ts">
import { PsButton, PsOrderStatusBadge, PsPrice, PsSection } from '@print-shop/ui'
import { PREPAYMENT_DISCOUNT_PERCENT } from '@print-shop/utils'
import type { Locale, OrderStatus, Part, PartStatus } from '@print-shop/types'

/** Guest order status page (order number + access token from email/confirmation). */
const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
// Private token URL — must never end up in a search index
useHead({
  meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { name: 'referrer', content: 'no-referrer' },
  ],
})

const orderNumber = String(route.params.number)
const token = String(route.query.token ?? '')

interface OrderView {
  orderNumber: string
  status: OrderStatus
  subtotalCents: number
  shippingCents: number
  discountCents: number
  prepaymentDiscountCents: number
  christmasDeliveryCents: number
  voucherCode: string | null
  totalCents: number
  carrier: string | null
  trackingNumber: string | null
  trackingUrl: string | null
  items: {
    name: string
    quantity: number
    unitPriceCents: number
    parts: Record<Part, PartStatus> | null
    colors: { slot: string; label: string; name: string; hex: string | null }[]
    personalization: string | null
  }[]
  invoice: { number: string } | null
  payments: {
    id: string
    method: string
    status: string
    amountCents: number
    bank?: { accountHolder: string; iban: string; bic: string; reference: string }
    bitcoin?: {
      address: string
      expectedSats: number
      receivedSats: number
      confirmations: number
      status: string
      requiredConfirmations: number
    }
  }[]
}

const { data, error, refresh } = await useFetch<{ order: OrderView }>(
  `/api/orders/${orderNumber}`,
  { query: { token } },
)

if (error.value) {
  throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Order not found' })
}

const order = computed(() => data.value!.order)
const bankPayment = computed(() => order.value.payments.find((p) => p.bank))
const bitcoinPayment = computed(() => order.value.payments.find((p) => p.bitcoin))

/** Poll bitcoin payment status via the provider sync endpoint. */
async function checkBitcoin() {
  const payment = bitcoinPayment.value
  if (!payment) return
  await $fetch(`/api/payments/bitcoin/${payment.id}/sync`, {
    method: 'POST',
    headers: { 'X-Order-Token': token },
  })
  await refresh()
}

/** "Pay now" for an unpaid Stripe order — reopens the embedded checkout here. */
const stripePayment = computed(() =>
  order.value.status === 'awaiting_payment'
    ? order.value.payments.find((p) => p.method === 'stripe' && p.status === 'pending')
    : undefined,
)
const { mountEl: stripeMount, mount: mountStripe } = useStripeEmbedded()
const stripeOpen = ref(false)
const stripeLoading = ref(false)
const stripeError = ref('')

async function payNow() {
  stripeLoading.value = true
  stripeError.value = ''
  try {
    const session = await $fetch<{
      clientSecret?: string
      publishableKey?: string
      redirectUrl?: string
    }>(`/api/orders/${orderNumber}/stripe-session`, { method: 'POST', query: { token } })
    if (session.redirectUrl) {
      // Mock mode: straight to the success page
      window.location.href = session.redirectUrl
      return
    }
    stripeOpen.value = true
    await mountStripe(
      { clientSecret: session.clientSecret ?? '', publishableKey: session.publishableKey ?? '' },
      { orderNumber, accessToken: token },
    )
  } catch (err) {
    stripeOpen.value = false
    console.error(err)
    // 409: paid or changed meanwhile (e.g. ?pay=1 reload after 3-D Secure) — show the fresh state
    if ((err as { statusCode?: number }).statusCode === 409) await refresh()
    if (stripePayment.value) stripeError.value = t('common.error')
  } finally {
    stripeLoading.value = false
  }
}

// Checkout lands here with ?pay=1 — opening the form on a real URL means a reload
// (e.g. back from the banking app) brings the payment step back instead of losing it.
onMounted(() => {
  if (!route.query.pay || !stripePayment.value) return
  // Scroll first so the loading payment box is visible while Stripe.js starts.
  document.querySelector('[data-testid="stripe-pay"]')?.scrollIntoView({ block: 'start' })
  void payNow()
})
</script>

<template>
  <PsSection>
    <div class="mx-auto max-w-[42rem]" data-testid="order-page">
      <div class="flex flex-wrap items-center justify-between gap-md">
        <h1 class="text-heading-medium">{{ t('order.title', { number: order.orderNumber }) }}</h1>
        <PsOrderStatusBadge :status="order.status" :label="t(`order.statuses.${order.status}`)" />
      </div>

      <ShopPartsProgress :items="order.items" class="mt-xl" />

      <h2 class="mt-2xl text-label-medium">{{ t('order.items') }}</h2>
      <ul class="mt-md flex flex-col gap-sm">
        <li
          v-for="(item, index) in order.items"
          :key="index"
          class="rounded-card border border-subtle bg-surface-elevated p-md text-body-regular"
        >
          <div class="flex justify-between">
            <span>{{ item.quantity }}× {{ item.name }}</span>
            <PsPrice :cents="item.unitPriceCents * item.quantity" :locale="locale as Locale" />
          </div>
          <ShopItemColors :colors="item.colors" :personalization="item.personalization" />
          <ShopItemParts v-if="item.parts" :parts="item.parts" />
        </li>
      </ul>
      <div
        v-if="order.discountCents > 0"
        class="mt-md flex justify-between text-body-regular"
        data-testid="order-discount"
      >
        <span class="text-secondary">{{
          t('cart.voucherLabel', { code: order.voucherCode ?? '' })
        }}</span>
        <span class="text-brand"
          >−<PsPrice :cents="order.discountCents" :locale="locale as Locale" size="sm"
        /></span>
      </div>
      <div
        v-if="order.prepaymentDiscountCents > 0"
        class="mt-md flex justify-between text-body-regular"
        data-testid="order-prepayment-discount"
      >
        <span class="text-secondary">{{
          t('cart.prepaymentDiscount', { percent: PREPAYMENT_DISCOUNT_PERCENT })
        }}</span>
        <span class="text-brand"
          >−<PsPrice :cents="order.prepaymentDiscountCents" :locale="locale as Locale" size="sm"
        /></span>
      </div>
      <div
        v-if="order.christmasDeliveryCents > 0"
        class="mt-md flex justify-between text-body-regular"
        data-testid="order-christmas-delivery"
      >
        <span class="text-secondary">{{ t('cart.christmasDelivery') }}</span>
        <PsPrice :cents="order.christmasDeliveryCents" :locale="locale as Locale" size="sm" />
      </div>
      <div class="mt-md flex justify-between border-t border-subtle pt-md text-label-medium">
        <span>{{ t('cart.total') }}</span>
        <PsPrice :cents="order.totalCents" :locale="locale as Locale" />
      </div>

      <div
        v-if="order.status === 'awaiting_bank_transfer' && bankPayment?.bank"
        class="mt-2xl rounded-card border border-brand/40 bg-brand/5 p-lg"
        data-testid="bank-details"
      >
        <h2 class="text-label-medium">{{ t('order.bank.title') }}</h2>
        <dl class="mt-md grid gap-sm text-body-regular">
          <div class="flex justify-between">
            <dt class="text-secondary">{{ t('order.bank.holder') }}</dt>
            <dd>{{ bankPayment.bank.accountHolder }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-secondary">IBAN</dt>
            <dd class="font-mono">{{ bankPayment.bank.iban }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-secondary">BIC</dt>
            <dd class="font-mono">{{ bankPayment.bank.bic }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-secondary">{{ t('order.bank.reference') }}</dt>
            <dd class="font-mono">{{ bankPayment.bank.reference }}</dd>
          </div>
        </dl>
      </div>

      <div
        v-if="bitcoinPayment?.bitcoin && order.status === 'awaiting_payment'"
        class="mt-2xl rounded-card border border-amber-500/40 bg-amber-500/5 p-lg"
        data-testid="bitcoin-details"
      >
        <h2 class="text-label-medium">{{ t('order.bitcoin.title') }}</h2>
        <p class="mt-md text-body-regular">
          {{
            t('order.bitcoin.sendTo', {
              amount: bitcoinPayment.bitcoin.expectedSats.toLocaleString(),
            })
          }}
        </p>
        <p class="mt-sm break-all font-mono text-caption" data-testid="bitcoin-address">
          {{ bitcoinPayment.bitcoin.address }}
        </p>
        <p class="mt-md text-body-regular" data-testid="bitcoin-confirmations">
          {{
            t('order.bitcoin.confirmations', {
              current: bitcoinPayment.bitcoin.confirmations,
              required: bitcoinPayment.bitcoin.requiredConfirmations,
            })
          }}
        </p>
        <PsButton
          variant="secondary"
          size="sm"
          class="mt-md"
          data-testid="bitcoin-check"
          @click="checkBitcoin"
        >
          {{ t('order.bitcoin.check') }}
        </PsButton>
      </div>

      <div
        v-if="stripePayment"
        class="mt-2xl rounded-card border border-brand/40 bg-brand/5 p-lg"
        data-testid="stripe-pay"
      >
        <h2 class="text-label-medium">{{ t('order.stripe.title') }}</h2>
        <p class="mt-md text-body-regular">{{ t('order.stripe.hint') }}</p>
        <p v-if="stripeError" class="mt-md text-body-regular text-danger" role="alert">
          {{ stripeError }}
        </p>
        <PsButton
          v-if="!stripeOpen"
          class="mt-md"
          :disabled="stripeLoading"
          data-testid="stripe-pay-now"
          @click="payNow"
        >
          {{ t('order.stripe.payNow') }}
        </PsButton>
        <div v-else ref="stripeMount" class="mt-md min-h-96" />
      </div>

      <p v-if="order.trackingNumber" class="mt-2xl text-body-regular" data-testid="tracking">
        📦 {{ order.carrier?.toUpperCase() }} ·
        <a
          v-if="order.trackingUrl"
          :href="order.trackingUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="font-mono underline"
          data-testid="tracking-link"
          >{{ order.trackingNumber }}</a
        >
        <span v-else class="font-mono">{{ order.trackingNumber }}</span>
      </p>

      <!-- Ruled register: whole row is the link, trailing icon says what happens -->
      <ul class="mt-2xl divide-y divide-rule border-y-2 border-ink">
        <li v-if="order.invoice">
          <a
            :href="`/api/orders/${orderNumber}/invoice.pdf?token=${encodeURIComponent(token)}`"
            download
            class="group flex min-h-14 items-center gap-md px-sm py-md font-semibold transition-colors hover:bg-paper-sunk"
            data-testid="invoice-download"
          >
            <ShopIcon name="file" class="text-ink-2" />
            <span class="flex-1">{{
              t('order.invoiceDownload', { number: order.invoice.number })
            }}</span>
            <ShopIcon
              name="download"
              class="text-ink-2 transition group-hover:text-hit motion-safe:group-hover:translate-y-0.5"
            />
          </a>
        </li>
        <li>
          <NuxtLink
            :to="localePath({ path: '/withdraw', query: { order: order.orderNumber } })"
            class="group flex min-h-14 items-center gap-md px-sm py-md font-semibold transition-colors hover:bg-paper-sunk"
            data-testid="order-withdraw"
          >
            <ShopIcon name="undo" class="text-ink-2" />
            <span class="flex-1">{{ t('withdraw.cta') }}</span>
            <ShopIcon
              name="arrow-right"
              class="text-ink-2 transition group-hover:text-hit motion-safe:group-hover:translate-x-0.5"
            />
          </NuxtLink>
        </li>
      </ul>
    </div>
  </PsSection>
</template>
