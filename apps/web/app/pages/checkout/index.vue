<script setup lang="ts">
import {
  calcPrepaymentDiscountCents,
  canLoadTracker,
  FREE_BOX_CAPACITY,
  formatCents,
  PREPAYMENT_DISCOUNT_PERCENT,
  qualifiesForFreeBox,
  SHIPPING_COUNTRIES,
} from '@print-shop/utils'
import { emailDomainTypo, isValidZip, NON_LATIN_LETTER } from '@print-shop/validators'
import type { ColorSelection, Locale } from '@print-shop/types'
import { adPlatformCookies } from '~/utils/tracking/queue'

/**
 * Checkout — deliberately animation-free (design rule: no strong animations
 * in the checkout). Guest checkout, no account required. One page, three numbered
 * sections; validation runs on submit and reports per field.
 */
const { t, locale } = useI18n()
const localePath = useLocalePath()
const cart = useCartStore()
const consentStore = useConsentStore()
const router = useRouter()
type CheckoutPaymentMethod = 'stripe' | 'bank_transfer' | 'bitcoin'
const paymentMethods = ref<CheckoutPaymentMethod[]>(['stripe', 'bank_transfer'])
// Admin switch: red "delivery currently ~2–3 weeks" replaces the regular delivery time line.
const { data: deliveryNotice } = useFetch<{ enabled: boolean }>('/api/delivery-notice', {
  key: 'delivery-notice',
  lazy: true,
})

useSeo({
  title: () => t('seo.checkout.title'),
  description: () => t('seo.checkout.description'),
})
useHead({ meta: [{ name: 'robots', content: 'noindex' }] })

onMounted(() => {
  cart.hydrate()
  consentStore.hydrate()
  if (cart.items.length === 0) router.replace(localePath('/cart'))
  void $fetch<{ methods: CheckoutPaymentMethod[] }>('/api/payments/methods')
    .then((config) => {
      paymentMethods.value = config.methods
    })
    .catch(() => {
      // Fail closed to the two production-supported methods.
    })
})

// Germany first, the rest alphabetically by localized name.
const countryOptions = computed(() => {
  const names = new Intl.DisplayNames([locale.value], { type: 'region' })
  const [home, ...abroad] = SHIPPING_COUNTRIES.map((code) => ({
    code,
    name: names.of(code) ?? code,
  }))
  return [home!, ...abroad.sort((a, b) => a.name.localeCompare(b.name, locale.value))]
})

const form = reactive({
  email: '',
  phone: '',
  firstName: '',
  lastName: '',
  company: '',
  street: '',
  zip: '',
  city: '',
  country: 'DE',
  note: '',
  // Opt-in, unchecked by default (GDPR consent) — email to the carrier for delivery notices.
  carrierEmailConsent: false,
})
// Shipping depends on the delivery country; the shared totals follow the select.
watch(
  () => form.country,
  (country) => {
    // Browser autofill (Safari) can set a country we don't offer: no option matches, so
    // v-model writes undefined. The totals keep the last valid country; the select stays
    // empty and blocks the order until the customer picks a country from the list.
    if (SHIPPING_COUNTRIES.includes(country)) cart.country = country
  },
  { immediate: true },
)
const countryUnsupported = computed(() => !SHIPPING_COUNTRIES.includes(form.country))

// Free 50 box from 150 € — optional, picked here, revalidated by the API.
const { data: productData } = useProducts()
const { data: colorData } = useColors()
const colors = computed(() => colorData.value?.colors ?? [])
const freeBoxEligible = computed(() => qualifiesForFreeBox(cart.totals.subtotalCents))
const freeBoxProducts = computed(() =>
  (productData.value?.products ?? []).filter((p) => p.capacity === FREE_BOX_CAPACITY),
)
const freeBoxId = ref('')
const freeBoxColors = ref<ColorSelection>({})
const freeBoxProduct = computed(() =>
  freeBoxEligible.value ? freeBoxProducts.value.find((p) => p.id === freeBoxId.value) : undefined,
)
watch(freeBoxId, () => {
  freeBoxColors.value = Object.fromEntries(
    (freeBoxProduct.value?.colorSlots ?? [])
      .filter((s) => s.defaultColorId)
      .map((s) => [s.slot, s.defaultColorId!]),
  )
})

const paymentMethod = ref<CheckoutPaymentMethod>('stripe')
const checkoutKey = ref<string | null>(null)
const submitting = ref(false)
const hydrated = ref(false)
const tracking = useTracking()
onMounted(() => {
  hydrated.value = true
  tracking.track('begin_checkout', {
    itemCount: cart.count,
    subtotalCents: cart.totals.subtotalCents,
  })
})
const errorMessage = ref('')

type Field = 'email' | 'firstName' | 'lastName' | 'company' | 'street' | 'zip' | 'city'
const errors = reactive<Partial<Record<Field, string>>>({})
const FIELD_ORDER: Field[] = ['email', 'firstName', 'lastName', 'company', 'street', 'zip', 'city']

function validate(): boolean {
  for (const key of FIELD_ORDER) delete errors[key]
  const required: Field[] = ['email', 'firstName', 'lastName', 'street', 'zip', 'city']
  for (const key of required) {
    if (!form[key].trim()) errors[key] = t(`shop.checkout.errors.${key}`)
  }
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = t('shop.checkout.errors.emailFormat')
  } else if (emailDomainTypo(form.email)) {
    errors.email = t('shop.checkout.errors.emailTypo', { domain: emailDomainTypo(form.email) })
  }
  const zip = form.zip.trim()
  if (zip && (zip.length < 3 || zip.length > 12)) errors.zip = t('shop.checkout.errors.zipFormat')
  else if (zip && !isValidZip(zip, form.country)) errors.zip = t('shop.checkout.errors.zipGermany')
  // Carriers print labels in Latin script only (same rule as the API).
  for (const key of ['firstName', 'lastName', 'company', 'street', 'zip', 'city'] as const) {
    if (!errors[key] && NON_LATIN_LETTER.test(form[key]))
      errors[key] = t('shop.checkout.errors.latin')
  }
  const first = FIELD_ORDER.find((key) => errors[key])
  if (first) {
    errorMessage.value = t('shop.checkout.errors.summary', { count: Object.keys(errors).length })
    nextTick(() => document.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus())
    return false
  }
  return true
}

interface CheckoutResponse {
  orderNumber: string
  accessToken: string
  totals: { totalCents: number }
  payment: { method: string; redirectUrl?: string; clientSecret?: string }
}

async function submit() {
  errorMessage.value = ''
  if (countryUnsupported.value) {
    document.querySelector<HTMLSelectElement>('#checkout-country')?.focus()
    return
  }
  if (!validate()) return
  if (freeBoxProduct.value?.colorSlots.some((s) => !freeBoxColors.value[s.slot])) {
    errorMessage.value = t('shop.checkout.errors.freeBoxColors')
    return
  }
  submitting.value = true
  try {
    checkoutKey.value ??= crypto.randomUUID()
    // Give the ingest endpoint a bounded chance to persist the session before
    // checkout links it. Tracking failure must never block order placement.
    await Promise.race([
      tracking.flush(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 1000)),
    ])
    const trackingSessionId = tracking.sessionId()
    const note = form.note.trim()
    const response = await $fetch<CheckoutResponse>('/api/checkout', {
      method: 'POST',
      headers: {
        'Idempotency-Key': checkoutKey.value,
        ...(trackingSessionId ? { 'x-tracking-session': trackingSessionId } : {}),
      },
      body: {
        items: cart.toCheckoutItems(),
        address: {
          firstName: form.firstName,
          lastName: form.lastName,
          company: form.company || undefined,
          street: form.street,
          zip: form.zip,
          city: form.city,
          country: form.country,
          email: form.email,
          phone: form.phone || undefined,
        },
        note: note || undefined,
        carrierEmailConsent: form.carrierEmailConsent,
        paymentMethod: paymentMethod.value,
        locale: locale.value,
        voucherCode: cart.voucher?.code,
        christmasDelivery: cart.totals.christmasDeliveryCents > 0,
        freeBox: freeBoxProduct.value
          ? { productId: freeBoxProduct.value.id, colorSelection: freeBoxColors.value }
          : undefined,
        // Consent snapshot at order time — canLoadTracker also rejects stale
        // CONSENT_VERSION, so outdated consent never reaches the server events.
        consent: {
          statistics: canLoadTracker('statistics', consentStore.consent),
          marketing: canLoadTracker('marketing', consentStore.consent),
        },
        // _fbp/_fbc/_ttp for the server-side purchase event (marketing consent only).
        attribution: canLoadTracker('marketing', consentStore.consent)
          ? adPlatformCookies()
          : undefined,
      },
    })
    checkoutKey.value = null
    cart.clear()
    const orderPath = localePath(`/order/${response.orderNumber}?token=${response.accessToken}`)
    if (response.payment.method === 'stripe' && response.payment.clientSecret) {
      // The cart is gone, so the payment step must live on a URL that survives a
      // reload (mobile tabs reload after the banking app for 3-D Secure/PayPal).
      // replace: "back" would only hit the empty checkout and bounce to /cart.
      await router.replace(`${orderPath}&pay=1`)
    } else if (response.payment.method === 'stripe' && response.payment.redirectUrl) {
      // Mock mode redirects straight to the success page
      window.location.href = response.payment.redirectUrl
    } else {
      await router.push(orderPath)
    }
  } catch (err) {
    // Stale voucher from localStorage (expired/exhausted meanwhile): drop it,
    // show the specific message, let the customer resubmit without the code.
    const details = (err as { data?: { details?: unknown } })?.data?.details
    const rejection = (details as { voucherRejection?: string } | undefined)?.voucherRejection
    if (rejection && cart.voucher) {
      cart.removeVoucher()
      errorMessage.value = t(`cart.voucherReason.${rejection}`, { amount: '' })
    } else if ((details as { christmasDelivery?: string } | undefined)?.christmasDelivery) {
      // Cutoff passed while the tab was open (totals don't re-check the clock).
      cart.christmasDelivery = false
      errorMessage.value = t('shop.checkout.errors.christmasDelivery')
    } else if (Array.isArray(details) && details.some((d) => String(d?.type).endsWith('_color'))) {
      // Cart line saved without (or with a since-disabled) colour — fixable via "edit" in the cart.
      errorMessage.value = t('shop.checkout.errors.colors')
    } else {
      errorMessage.value = t('common.error')
    }
    console.error(err)
  } finally {
    submitting.value = false
  }
}

const paymentOptions = computed(() => {
  const options = {
    stripe: {
      value: 'stripe' as const,
      label: t('checkout.payStripe'),
      hint: t('shop.checkout.payHints.stripe'),
    },
    bank_transfer: {
      value: 'bank_transfer' as const,
      label: t('checkout.payBank'),
      hint: t('shop.checkout.payHints.bank_transfer', { percent: PREPAYMENT_DISCOUNT_PERCENT }),
    },
    bitcoin: {
      value: 'bitcoin' as const,
      label: t('checkout.payBitcoin'),
      hint: t('shop.checkout.payHints.bitcoin'),
    },
  }
  return paymentMethods.value.map((method) => options[method])
})

watchEffect(() => {
  if (!paymentMethods.value.includes(paymentMethod.value)) {
    paymentMethod.value = paymentMethods.value[0] ?? 'bank_transfer'
  }
})

const money = (cents: number) => formatCents(cents, locale.value as Locale)
const totalCents = computed(
  () =>
    cart.totals.totalCents -
    (paymentMethod.value === 'bank_transfer' ? calcPrepaymentDiscountCents(cart.totals) : 0),
)
const summaryOpen = ref(false)
</script>

<template>
  <div class="kb-wrap pb-16 pt-8 md:pb-24 md:pt-12">
    <h1 class="kb-display text-[3rem] sm:text-[4rem]">{{ t('checkout.title') }}</h1>
    <p class="mt-2 flex items-center gap-2 text-ink-2">
      <ShopIcon name="lock" :size="16" />
      {{ t('checkout.guestHint') }}
    </p>

    <!-- Mobile: collapsible order summary above the form -->
    <details
      class="mt-6 border-y border-ink lg:hidden"
      :open="summaryOpen"
      @toggle="summaryOpen = ($event.target as HTMLDetailsElement).open"
    >
      <summary
        class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden"
      >
        <span class="flex items-center gap-2 font-semibold">
          <ShopIcon name="chevron-down" :size="18" :class="summaryOpen ? 'rotate-180' : ''" />
          {{ summaryOpen ? t('shop.checkout.hideSummary') : t('shop.checkout.showSummary') }}
        </span>
        <span class="kb-num text-[1.125rem] font-bold">{{ money(totalCents) }}</span>
      </summary>
      <div class="pb-5">
        <ul class="divide-y divide-rule border-b border-rule">
          <li v-for="item in cart.items" :key="item.key" class="flex justify-between gap-3 py-3">
            <span>
              <span class="kb-num">{{ item.quantity }}×</span> {{ item.name }}
              <span v-if="item.colorNames.length" class="block text-sm text-ink-2">{{
                item.colorNames.join(' · ')
              }}</span>
              <span v-if="item.personalization" class="block text-sm text-ink-2">{{
                t('shop.product.personalization.line', { name: item.personalization })
              }}</span>
              <span v-if="item.labelText" class="block text-sm text-ink-2">{{
                t('shop.product.labelText.line', { text: item.labelText })
              }}</span>
            </span>
            <span class="kb-num">{{ money(item.unitPriceCents * item.quantity) }}</span>
          </li>
          <li
            v-if="freeBoxProduct"
            class="flex justify-between gap-3 py-3"
            data-testid="free-box-line-mobile"
          >
            <span
              ><span class="kb-num">1×</span>
              {{ pickTranslation(freeBoxProduct, locale).name }}</span
            >
            <span class="font-semibold text-ok">{{ t('shop.checkout.freeBox.free') }}</span>
          </li>
        </ul>
      </div>
    </details>

    <form
      class="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14"
      novalidate
      data-testid="checkout-form"
      @submit.prevent="submit"
    >
      <div class="flex flex-col gap-12">
        <!-- 1 Contact -->
        <fieldset class="min-w-0">
          <legend class="flex w-full items-baseline gap-3 border-b border-ink pb-3">
            <span class="kb-display text-[2rem] text-hit" aria-hidden="true">1</span>
            <span class="kb-heading text-[1.5rem]">{{ t('shop.checkout.contactTitle') }}</span>
          </legend>
          <div class="mt-5 grid gap-5 sm:grid-cols-2">
            <ShopField
              v-model="form.email"
              :label="t('checkout.email')"
              :error="errors.email"
              :hint="t('shop.checkout.emailHint')"
              type="email"
              name="email"
              autocomplete="email"
              inputmode="email"
              autocapitalize="off"
              spellcheck="false"
              required
              class="sm:col-span-2"
            />
            <ShopField
              v-model="form.phone"
              :label="t('shop.checkout.phone')"
              optional
              type="tel"
              name="phone"
              autocomplete="tel"
              inputmode="tel"
            />
            <label
              class="flex cursor-pointer items-start gap-3 text-sm text-ink-2 sm:col-span-2"
              data-testid="carrier-email-consent"
            >
              <input
                v-model="form.carrierEmailConsent"
                type="checkbox"
                name="carrierEmailConsent"
                class="mt-0.5 size-5 shrink-0"
              />
              <span>{{ t('shop.checkout.carrierEmailConsent') }}</span>
            </label>
          </div>
        </fieldset>

        <!-- 2 Address -->
        <fieldset class="min-w-0">
          <legend class="flex w-full items-baseline gap-3 border-b border-ink pb-3">
            <span class="kb-display text-[2rem] text-hit" aria-hidden="true">2</span>
            <span class="kb-heading text-[1.5rem]">{{ t('shop.checkout.addressTitle') }}</span>
          </legend>
          <div class="mt-5 grid gap-5 sm:grid-cols-6">
            <ShopField
              v-model="form.firstName"
              :label="t('checkout.firstName')"
              :error="errors.firstName"
              name="firstName"
              autocomplete="given-name"
              required
              class="sm:col-span-3"
            />
            <ShopField
              v-model="form.lastName"
              :label="t('checkout.lastName')"
              :error="errors.lastName"
              name="lastName"
              autocomplete="family-name"
              required
              class="sm:col-span-3"
            />
            <ShopField
              v-model="form.company"
              :label="t('shop.checkout.company')"
              :error="errors.company"
              optional
              name="company"
              autocomplete="organization"
              class="sm:col-span-6"
            />
            <ShopField
              v-model="form.street"
              :label="t('checkout.street')"
              :error="errors.street"
              name="street"
              autocomplete="street-address"
              required
              class="sm:col-span-6"
            />
            <ShopField
              v-model="form.zip"
              :label="t('checkout.zip')"
              :error="errors.zip"
              name="zip"
              autocomplete="postal-code"
              inputmode="numeric"
              required
              class="sm:col-span-2"
            />
            <ShopField
              v-model="form.city"
              :label="t('checkout.city')"
              :error="errors.city"
              name="city"
              autocomplete="address-level2"
              required
              class="sm:col-span-4"
            />
            <div class="sm:col-span-6">
              <label for="checkout-country" class="kb-label">{{ t('checkout.country') }}</label>
              <select
                id="checkout-country"
                v-model="form.country"
                name="country"
                autocomplete="country"
                class="kb-input"
                required
                :aria-invalid="countryUnsupported ? 'true' : undefined"
                :aria-describedby="countryUnsupported ? 'checkout-country-error' : undefined"
              >
                <option v-for="c in countryOptions" :key="c.code" :value="c.code">
                  {{ c.name }}
                </option>
              </select>
              <p
                v-if="countryUnsupported"
                id="checkout-country-error"
                class="kb-error"
                role="alert"
                data-testid="checkout-country-error"
              >
                {{ t('shop.checkout.errors.countryUnsupported') }}
              </p>
            </div>
          </div>
        </fieldset>

        <!-- 3 Payment -->
        <fieldset class="min-w-0">
          <legend class="flex w-full items-baseline gap-3 border-b border-ink pb-3">
            <span class="kb-display text-[2rem] text-hit" aria-hidden="true">3</span>
            <span class="kb-heading text-[1.5rem]">{{ t('checkout.payment') }}</span>
          </legend>
          <div class="mt-5 flex flex-col gap-2">
            <label
              v-for="option in paymentOptions"
              :key="option.value"
              class="flex min-h-16 cursor-pointer items-center gap-4 border px-4 py-3 transition-colors has-[:checked]:border-ink has-[:checked]:bg-paper-raised has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-hit"
              :class="paymentMethod === option.value ? 'border-ink' : 'border-rule-strong'"
              :data-testid="`payment-${option.value}`"
            >
              <input
                v-model="paymentMethod"
                type="radio"
                name="paymentMethod"
                :value="option.value"
                class="size-5 shrink-0"
              />
              <span>
                <span class="block font-bold">{{ option.label }}</span>
                <span class="block text-sm text-ink-2">{{ option.hint }}</span>
              </span>
            </label>
          </div>

          <div
            v-if="freeBoxEligible"
            class="mt-8 border border-ink bg-paper-raised p-4"
            data-testid="free-box"
          >
            <p class="flex items-center gap-2 font-bold">
              <ShopIcon name="gift" :size="18" />{{ t('shop.checkout.freeBox.title') }}
            </p>
            <p class="text-sm text-ink-2">{{ t('shop.checkout.freeBox.hint') }}</p>
            <label for="checkout-free-box" class="kb-label mt-4">{{
              t('shop.checkout.freeBox.label')
            }}</label>
            <select
              id="checkout-free-box"
              v-model="freeBoxId"
              name="freeBox"
              class="kb-input"
              data-testid="free-box-select"
            >
              <option value="">{{ t('shop.checkout.freeBox.none') }}</option>
              <option v-for="p in freeBoxProducts" :key="p.id" :value="p.id">
                {{ pickTranslation(p, locale).name }}
              </option>
            </select>
            <ShopColorPicker
              v-if="freeBoxProduct"
              v-model="freeBoxColors"
              class="mt-5"
              :zones="freeBoxProduct.colorSlots.map((s) => ({ slot: s.slot, label: s.label }))"
              :colors="colors"
            />
          </div>

          <div class="mt-6">
            <label for="checkout-note" class="kb-label">
              {{ t('shop.checkout.note') }}
              <span class="font-normal text-ink-2">({{ t('shop.form.optional') }})</span>
            </label>
            <textarea
              id="checkout-note"
              v-model="form.note"
              name="note"
              rows="3"
              maxlength="900"
              class="kb-input min-h-24 resize-y"
            />
          </div>
        </fieldset>
      </div>

      <aside
        class="flex h-fit flex-col gap-6 bg-paper-raised p-5 outline outline-1 outline-rule md:p-6 lg:sticky lg:top-24"
      >
        <h2 class="kb-heading hidden text-[1.5rem] lg:block">{{ t('checkout.summary') }}</h2>
        <ul class="hidden divide-y divide-rule border-y border-rule lg:block">
          <li v-for="item in cart.items" :key="item.key" class="flex justify-between gap-3 py-3">
            <span>
              <span class="kb-num">{{ item.quantity }}×</span> {{ item.name }}
              <span v-if="item.colorNames.length" class="block text-sm text-ink-2">{{
                item.colorNames.join(' · ')
              }}</span>
              <span v-if="item.personalization" class="block text-sm text-ink-2">{{
                t('shop.product.personalization.line', { name: item.personalization })
              }}</span>
              <span v-if="item.labelText" class="block text-sm text-ink-2">{{
                t('shop.product.labelText.line', { text: item.labelText })
              }}</span>
            </span>
            <span class="kb-num">{{ money(item.unitPriceCents * item.quantity) }}</span>
          </li>
          <li
            v-if="freeBoxProduct"
            class="flex justify-between gap-3 py-3"
            data-testid="free-box-line"
          >
            <span
              ><span class="kb-num">1×</span>
              {{ pickTranslation(freeBoxProduct, locale).name }}</span
            >
            <span class="font-semibold text-ok">{{ t('shop.checkout.freeBox.free') }}</span>
          </li>
        </ul>
        <ShopTotals prefix="checkout" :prepayment="paymentMethod === 'bank_transfer'" />
        <ShopVoucherForm />

        <p
          v-if="errorMessage"
          class="kb-error flex gap-2"
          role="alert"
          data-testid="checkout-error"
        >
          <ShopIcon name="alert" :size="18" class="mt-0.5" />
          {{ errorMessage }}
        </p>

        <p
          v-if="cart.items.some((i) => i.personalization)"
          class="flex gap-2 text-sm text-warn"
          data-testid="checkout-personalization-withdrawal"
        >
          <ShopIcon name="alert" :size="18" class="mt-0.5" />
          {{ t('shop.product.personalization.withdrawal') }}
        </p>

        <p
          v-if="deliveryNotice?.enabled"
          class="kb-error flex gap-2"
          data-testid="checkout-delivery-delay"
        >
          <ShopIcon name="alert" :size="18" class="mt-0.5" />
          {{ t('shop.checkout.deliveryDelay') }}
        </p>
        <p v-else class="text-sm text-ink-2" data-testid="checkout-delivery-time">
          {{ t('shop.product.deliveryTime') }}
        </p>

        <!-- EU harmonised legal-guarantee notice (Art. 246a EGBGB), linked not inline -->
        <p class="text-sm text-ink-2">
          <NuxtLink
            :to="localePath('/legal/guarantee')"
            target="_blank"
            class="text-ink underline"
            data-testid="checkout-legal-guarantee"
            >{{ t('footer.guarantee') }}</NuxtLink
          >
        </p>

        <p class="text-sm text-ink-2" data-testid="checkout-legal">
          <i18n-t keypath="shop.checkout.legal" tag="span" scope="global">
            <template #terms>
              <NuxtLink
                :to="localePath('/legal/terms')"
                target="_blank"
                class="text-ink underline"
                >{{ t('footer.terms') }}</NuxtLink
              >
            </template>
            <template #withdrawal>
              <NuxtLink
                :to="localePath('/legal/withdrawal')"
                target="_blank"
                class="text-ink underline"
                >{{ t('shop.checkout.withdrawalLink') }}</NuxtLink
              >
            </template>
            <template #privacy>
              <NuxtLink
                :to="localePath('/legal/privacy')"
                target="_blank"
                class="text-ink underline"
                >{{ t('footer.privacy') }}</NuxtLink
              >
            </template>
          </i18n-t>
        </p>

        <button
          type="submit"
          class="kb-btn kb-btn-hit w-full text-[1.0625rem]"
          :disabled="submitting || !hydrated || countryUnsupported"
          :aria-busy="submitting"
          data-testid="submit-order"
        >
          <span
            v-if="submitting"
            class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
          {{ t('checkout.submit') }}
        </button>
      </aside>
    </form>
  </div>
</template>
