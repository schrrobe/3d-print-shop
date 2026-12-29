<script setup lang="ts">
import {
  PsButton,
  PsCard,
  PsDialog,
  PsInput,
  PsOrderStatusBadge,
  PsPrice,
  PsSelect,
  PsTextarea,
  PsBadge,
  useToast,
} from '@print-shop/ui'
import {
  calcShippingCents,
  eurosToCents,
  formatCents,
  isUsCountry,
  ORDER_STATUS_TRANSITIONS,
  recipientOf,
  SHIPPING_COUNTRIES,
} from '@print-shop/utils'
import { emailDomainTypo, type DeliveryAddress } from '@print-shop/validators'
import type { PaylinkLine } from '~/components/admin/AdminPaylinkLines.vue'
import {
  PART_EDITABLE_STATUSES,
  type OrderStatus,
  type Part,
  type PartStatus,
} from '@print-shop/types'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const route = useRoute()
const auth = useAdminAuthStore()
const orderId = String(route.params.id)

type ItemColor = { slot: string; label: string; name: string; hex: string | null }

interface AdminOrderDetail {
  id: string
  orderNumber: string
  /** Customer status page link, as in the order mails */
  orderUrl: string
  status: OrderStatus
  source: 'shop' | 'admin' | 'quote'
  locale: string
  note: string | null
  email: string
  carrierEmailConsentAt: string | null
  firstName: string
  lastName: string
  company: string | null
  street: string
  zip: string
  city: string
  country: string
  deliveryAddress: DeliveryAddress | null
  subtotalCents: number
  shippingCents: number
  christmasDeliveryCents: number
  totalCents: number
  shippedAt: string | null
  carrier: string | null
  trackingNumber: string | null
  trackingUrl: string | null
  internalNote: string | null
  /** Latest DHL label; active = not yet shipped, can be cancelled */
  dhlLabel: { trackingNumber: string | null; active: boolean } | null
  packedWeightGrams: number | null
  items: {
    id: string
    name: string
    quantity: number
    unitPriceCents: number
    personalization: string | null
    colors: ItemColor[]
    productId: string | null
    housingStatus: PartStatus
    insertStatus: PartStatus
    lidStatus: PartStatus
  }[]
  payments: {
    id: string
    method: string
    status: string
    amountCents: number
    stripePaymentLinkUrl: string | null
  }[]
  invoice: {
    id: string
    number: string
    sentAt: string | null
    cancellationNumber: string | null
  } | null
  /** Cancelled invoices of an order reactivated after the cancel */
  replacedInvoices: { id: string; number: string; cancellationNumber: string | null }[]
  tickets: { id: string; ticketNumber: string; status: string; subject: string }[]
  providerAssignments: ProviderAssignment[]
}

interface ProviderAssignment {
  id: string
  status: 'assigned' | 'completed' | 'received' | 'cancelled'
  provider: { id: string; name: string }
  shareCustomerData: boolean
  note: string | null
  emailSentAt: string | null
  createdAt: string
  /** Only with providers:read */
  rateBp?: number
  baseCents?: number
  payoutCents?: number
}

const ASSIGNMENT_LABELS: Record<ProviderAssignment['status'], string> = {
  assigned: 'beauftragt',
  completed: 'fertig gemeldet',
  received: 'eingegangen',
  cancelled: 'storniert',
}

const { data, refresh } = await useFetch<{ order: AdminOrderDetail }>(
  `/api/admin/orders/${orderId}`,
  { credentials: 'include', server: false },
)

const order = computed(() => data.value?.order)
const nextStatuses = computed(() =>
  order.value ? ORDER_STATUS_TRANSITIONS[order.value.status] : [],
)

const carrier = ref('dhl')
const trackingNumber = ref('')
const trackingUrl = ref('')

// Drafts follow the saved value only when it changes, so a refresh after
// another action never wipes unsaved input.
const internalNote = ref('')
const trackingUrlDraft = ref('')
watch(
  () => order.value?.internalNote,
  (v) => (internalNote.value = v ?? ''),
  { immediate: true },
)
watch(
  () => order.value?.trackingUrl,
  (v) => (trackingUrlDraft.value = v ?? ''),
  { immediate: true },
)

function updateOrder(body: {
  internalNote?: string | null
  trackingUrl?: string | null
  deliveryAddress?: DeliveryAddress | null
  email?: string
}) {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body,
        credentials: 'include',
      }),
    { success: 'Gespeichert', error: 'Speichern fehlgeschlagen' },
  )
}

const weightGrams = ref('')
const labelUrl = `/api/admin/orders/${orderId}/dhl-label.pdf`
// Ship form follows the active label: carrier DHL + its shipment number.
watch(
  order,
  (o) => {
    if (o?.dhlLabel?.active) {
      carrier.value = 'dhl'
      trackingNumber.value = o.dhlLabel.trackingNumber ?? ''
    }
    if (!weightGrams.value && o?.packedWeightGrams) weightGrams.value = String(o.packedWeightGrams)
  },
  { immediate: true },
)

const { run, pending } = useAdminAction({ refresh })
const toast = useToast()

const openPaymentLink = computed(
  () =>
    order.value?.payments.find(
      (p) => p.method === 'stripe_payment_link' && p.status === 'pending' && p.stripePaymentLinkUrl,
    )?.stripePaymentLinkUrl ?? null,
)

async function copyPaymentLink() {
  if (!openPaymentLink.value) return
  try {
    await navigator.clipboard.writeText(openPaymentLink.value)
    toast.show('Link kopiert', { variant: 'success' })
  } catch {
    toast.show('Kopieren fehlgeschlagen', { variant: 'error' })
  }
}

function resendInvoice() {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/invoice/resend`, {
        method: 'POST',
        credentials: 'include',
      }),
    { success: 'Rechnung versendet', error: 'Rechnungsversand fehlgeschlagen' },
  )
}

function resendConfirmation() {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/confirmation/resend`, {
        method: 'POST',
        credentials: 'include',
      }),
    {
      success: 'Bestellbestätigung versendet',
      error: 'Versand der Bestellbestätigung fehlgeschlagen',
    },
  )
}

function resendPaymentLink() {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/payment-link/resend`, {
        method: 'POST',
        credentials: 'include',
      }),
    { success: 'Zahlungslink versendet', error: 'Versand des Zahlungslinks fehlgeschlagen' },
  )
}

async function setStatus(status: OrderStatus) {
  let providerCancelEmailSent: boolean | null = null
  let providerCancelFailed = false
  let manualRefund = false
  let customerEmailSent: boolean | null = null
  await run(
    async () => {
      const res = await $fetch<{
        providerCancelEmailSent: boolean | null
        providerCancelFailed: boolean
        manualRefund: boolean
        customerEmailSent: boolean | null
      }>(`/api/admin/orders/${orderId}/status`, {
        method: 'POST',
        body: { status },
        credentials: 'include',
      })
      providerCancelEmailSent = res.providerCancelEmailSent
      providerCancelFailed = res.providerCancelFailed
      manualRefund = res.manualRefund
      customerEmailSent = res.customerEmailSent
    },
    { success: `Status → ${status}`, error: 'Statuswechsel fehlgeschlagen' },
  )
  warnCancelEmail(providerCancelEmailSent)
  if (providerCancelFailed)
    toast.show(
      'Externer Auftrag konnte nicht storniert werden – bitte unter „Externe Fertigung“ manuell stornieren',
      {
        variant: 'error',
      },
    )
  if (manualRefund)
    toast.show('Überweisung/Bitcoin-Zahlung bitte manuell an den Kunden zurückzahlen', {
      variant: 'error',
    })
  if (customerEmailSent === false)
    toast.show(
      'Storno-Mail an den Kunden fehlgeschlagen – Stornorechnung herunterladen und selbst senden',
      {
        variant: 'error',
      },
    )
}

// Cancelling or refunding sends paid money back, so it asks first.
const endStatus = ref<'cancelled' | 'refunded' | null>(null)
const endOpen = computed({
  get: () => endStatus.value !== null,
  set: (open) => {
    if (!open) endStatus.value = null
  },
})
const sumCents = (status: string, stripe: boolean) =>
  (order.value?.payments ?? [])
    .filter((p) => p.status === status && p.method.startsWith('stripe') === stripe)
    .reduce((sum, p) => sum + p.amountCents, 0)
const paidCents = (stripe: boolean) => sumCents('paid', stripe)
// Retry after "already refunded, but the order changed": the money is back already.
const refundedCents = computed(() => sumCents('refunded', true))
const anyPayment = computed(() => paidCents(true) + paidCents(false) + refundedCents.value > 0)

function requestStatus(status: OrderStatus) {
  if (status === 'cancelled' || status === 'refunded') endStatus.value = status
  else void setStatus(status)
}

async function confirmEnd() {
  const status = endStatus.value
  endStatus.value = null
  if (status) await setStatus(status)
}

const PART_LABELS: Record<Part, string> = {
  housing: 'Gehäuse',
  insert: 'Einsatz',
  lid: 'Deckel & Verschluss',
}
const partsEditable = computed(
  () =>
    auth.can('print-jobs:write') &&
    !!order.value &&
    PART_EDITABLE_STATUSES.includes(order.value.status),
)
const partStatusOf = (item: AdminOrderDetail['items'][number], part: Part) => item[`${part}Status`]
/** Bauteil-Tabellen ein-/ausblenden; per Cookie über Bestellungen hinweg gemerkt. */
const showParts = useCookie('admin-show-parts', { default: () => true, maxAge: 60 * 60 * 24 * 365 })

/** "fertig" implies "in Fertigung"; unticking "in Fertigung" resets to open. */
async function setPart(
  itemId: string,
  part: Part,
  step: 'in_progress' | 'done',
  box: HTMLInputElement,
) {
  const checked = box.checked
  const status: PartStatus = checked ? step : step === 'done' ? 'in_progress' : 'open'
  const ok = await run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/items/${itemId}/parts`, {
        method: 'PATCH',
        body: { [part]: status },
        credentials: 'include',
      }),
    { success: 'Fertigungsstand gespeichert', error: 'Speichern fehlgeschlagen' },
  )
  // The bound :checked did not change, so Vue would leave the box toggled.
  if (!ok) box.checked = !checked
}

// Storno aufheben: only a never paid order with an open payment (transfer came in late).
const reactivatable = computed(
  () =>
    order.value?.status === 'cancelled' &&
    !order.value.payments.some((p) => p.status === 'paid' || p.status === 'refunded') &&
    order.value.payments.some((p) => p.status === 'pending'),
)

function reactivate() {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/reactivate`, {
        method: 'POST',
        credentials: 'include',
      }),
    { success: 'Storno aufgehoben', error: 'Reaktivieren fehlgeschlagen' },
  )
}

function markPaid() {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/mark-paid`, {
        method: 'POST',
        body: {},
        credentials: 'include',
      }),
    { success: 'Als bezahlt markiert', error: 'Aktion fehlgeschlagen' },
  )
}

// ---------- Edit paylink items ----------
const itemsEditable = computed(
  () =>
    auth.can('orders:write') &&
    order.value?.source === 'admin' &&
    order.value.status === 'awaiting_payment' &&
    !!openPaymentLink.value,
)
const itemsOpen = ref(false)
const editLines = ref<PaylinkLine[]>([])
const editShippingEuros = ref('')
const editTotalCents = computed(
  () =>
    editLines.value.reduce(
      (sum, l) => sum + eurosToCents(Number(l.priceEuros) || 0) * (Number(l.quantity) || 0),
      0,
    ) + eurosToCents(Number(editShippingEuros.value) || 0),
)

function openItems() {
  const o = order.value!
  editLines.value = o.items.map((i) => ({
    productId: i.productId ?? undefined,
    name: i.name,
    quantity: String(i.quantity),
    priceEuros: (i.unitPriceCents / 100).toFixed(2),
  }))
  editShippingEuros.value = (o.shippingCents / 100).toFixed(2)
  itemsOpen.value = true
}

async function saveItems() {
  let emailSent = true
  const ok = await run(
    async () => {
      ;({ emailSent } = await $fetch<{ emailSent: boolean }>(`/api/admin/orders/${orderId}/items`, {
        method: 'PUT',
        credentials: 'include',
        body: {
          shippingCents: eurosToCents(Number(editShippingEuros.value)),
          items: editLines.value.map((l) => ({
            productId: l.productId,
            name: l.name,
            quantity: Number(l.quantity),
            unitPriceCents: eurosToCents(Number(l.priceEuros)),
          })),
        },
      }))
    },
    { error: 'Ändern fehlgeschlagen' },
  )
  if (!ok) return
  itemsOpen.value = false
  if (emailSent) toast.show('Paylink geändert, neuer Link verschickt', { variant: 'success' })
  else
    toast.show('Paylink geändert, E-Mail fehlgeschlagen – Link manuell senden', {
      variant: 'error',
    })
}

// ---------- Delivery address ----------
const deliveryOpen = ref(false)
const deliveryForm = reactive({
  firstName: '',
  lastName: '',
  company: '',
  street: '',
  zip: '',
  city: '',
  country: 'DE',
})
const countryNames = new Intl.DisplayNames(['de'], { type: 'region' })
const countryOptions = computed(() => {
  const countries =
    order.value && isUsCountry(recipientOf(order.value).country)
      ? [...SHIPPING_COUNTRIES, 'US']
      : SHIPPING_COUNTRIES
  return countries.map((code) => ({ value: code, label: countryNames.of(code) ?? code }))
})
function openDelivery() {
  // Start from the current recipient so support only edits what changed.
  const to = recipientOf(order.value!)
  for (const key of Object.keys(deliveryForm) as (keyof typeof deliveryForm)[])
    deliveryForm[key] = to[key] ?? ''
  if (isUsCountry(deliveryForm.country)) deliveryForm.country = 'US'
  deliveryOpen.value = true
}
/** Shipping is not recalculated — just flag when the new country would have cost a different rate. */
const deliveryShippingDiffers = computed(
  () =>
    !!order.value &&
    !isUsCountry(deliveryForm.country) &&
    calcShippingCents(order.value.subtotalCents, deliveryForm.country) !==
      order.value.shippingCents,
)
async function saveDelivery(deliveryAddress: DeliveryAddress | null) {
  if (await updateOrder({ deliveryAddress })) deliveryOpen.value = false
}

// ---------- Customer email ----------
const emailOpen = ref(false)
const emailDraft = ref('')
const emailTypo = computed(() => emailDomainTypo(emailDraft.value))
function openEmail() {
  emailDraft.value = order.value!.email
  emailOpen.value = true
}
async function saveEmail() {
  if (emailTypo.value) return
  if (await updateOrder({ email: emailDraft.value.trim() })) emailOpen.value = false
}

// ---------- External production ----------
const liveAssignment = computed(
  () => order.value?.providerAssignments.find((a) => a.status !== 'cancelled') ?? null,
)
const pastAssignments = computed(
  () => order.value?.providerAssignments.filter((a) => a.status === 'cancelled') ?? [],
)
const canAssign = computed(
  () =>
    auth.can('provider-orders:write') &&
    !!order.value &&
    ['paid', 'in_production'].includes(order.value.status) &&
    (!liveAssignment.value || liveAssignment.value.status === 'assigned'),
)
const { data: providerOptions } = await useFetch<{
  providers: { id: string; name: string; defaultRateBp?: number }[]
}>('/api/admin/providers/options', {
  credentials: 'include',
  server: false,
  immediate: auth.can('provider-orders:write'),
})
const assignForm = reactive({ providerId: '', ratePercent: '', shareCustomerData: false, note: '' })
watch(
  () => assignForm.providerId,
  (id) => {
    const p = providerOptions.value?.providers.find((x) => x.id === id)
    assignForm.ratePercent = p?.defaultRateBp !== undefined ? String(p.defaultRateBp / 100) : ''
  },
)

/** Warns when the previous provider could not be told about a cancellation. */
function warnCancelEmail(sent: boolean | null | undefined) {
  if (sent === false)
    toast.show('Storno-Mail an den bisherigen Anbieter fehlgeschlagen – bitte direkt informieren', {
      variant: 'error',
    })
}

async function assignProvider() {
  let emailSent = true
  let cancelEmailSent: boolean | null = null
  const ok = await run(
    async () => {
      const res = await $fetch<{ emailSent: boolean; cancelEmailSent: boolean | null }>(
        `/api/admin/providers/assign/${orderId}`,
        {
          method: 'POST',
          credentials: 'include',
          body: {
            providerId: assignForm.providerId,
            // Admins freeze exactly the displayed rate (a concurrent default change must not slip in).
            ...(auth.can('providers:write')
              ? { rateBp: Math.round(Number(assignForm.ratePercent) * 100) }
              : {}),
            shareCustomerData: assignForm.shareCustomerData,
            note: assignForm.note.trim() || null,
          },
        },
      )
      emailSent = res.emailSent
      cancelEmailSent = res.cancelEmailSent
    },
    { error: 'Vergabe fehlgeschlagen' },
  )
  if (!ok) return
  // The new provider is filtered out of the select; a stale id would re-assign it.
  Object.assign(assignForm, { providerId: '', ratePercent: '', shareCustomerData: false, note: '' })
  toast.show(
    emailSent
      ? 'Auftrag vergeben und per E-Mail versendet'
      : 'Auftrag vergeben, E-Mail-Versand fehlgeschlagen – bitte erneut senden',
    { variant: emailSent ? 'success' : 'error' },
  )
  warnCancelEmail(cancelEmailSent)
}

async function setAssignmentStatus(id: string, status: 'completed' | 'received' | 'cancelled') {
  let cancelEmailSent: boolean | null = null
  await run(
    async () => {
      const res = await $fetch<{ cancelEmailSent: boolean | null }>(
        `/api/admin/providers/assignments/${id}/status`,
        { method: 'POST', credentials: 'include', body: { status } },
      )
      cancelEmailSent = res.cancelEmailSent
    },
    { success: `Externer Auftrag: ${ASSIGNMENT_LABELS[status]}`, error: 'Aktion fehlgeschlagen' },
  )
  warnCancelEmail(cancelEmailSent)
}

function resendAssignment(id: string) {
  return run(
    () =>
      $fetch(`/api/admin/providers/assignments/${id}/resend`, {
        method: 'POST',
        credentials: 'include',
      }),
    { success: 'Auftrag erneut gesendet', error: 'E-Mail-Versand fehlgeschlagen' },
  )
}

async function createDhlLabel() {
  // Open the tab inside the click — popup blockers drop window.open after an await.
  const tab = window.open('', '_blank')
  let warnings: string[] = []
  const ok = await run(
    async () => {
      const res = await $fetch<{ trackingNumber: string; warnings: string[] }>(
        `/api/admin/orders/${orderId}/dhl-label`,
        {
          method: 'POST',
          body: { weightGrams: Number(weightGrams.value) },
          credentials: 'include',
        },
      )
      warnings = res.warnings
    },
    { success: 'DHL-Label erstellt', error: 'DHL-Label fehlgeschlagen' },
  )
  if (!ok) return tab?.close()
  if (tab) tab.location.href = labelUrl
  if (warnings.length) toast.show(`DHL-Hinweis: ${warnings.join(' · ')}`, { variant: 'error' })
}

function withdrawCarrierEmailConsent() {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/carrier-email-consent/withdraw`, {
        method: 'POST',
        credentials: 'include',
      }),
    { success: 'Einwilligung widerrufen', error: 'Aktion fehlgeschlagen' },
  )
}

function printDhlLabel() {
  window.open(labelUrl, '_blank')
}

async function cancelDhlLabel() {
  const ok = await run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/dhl-label`, {
        method: 'DELETE',
        credentials: 'include',
      }),
    { success: 'DHL-Label storniert', error: 'DHL-Storno fehlgeschlagen' },
  )
  if (ok) trackingNumber.value = ''
}

function ship() {
  return run(
    () =>
      $fetch(`/api/admin/orders/${orderId}/shipping`, {
        method: 'POST',
        body: {
          carrier: carrier.value,
          trackingNumber: trackingNumber.value,
          trackingUrl: trackingUrl.value.trim() || null,
        },
        credentials: 'include',
      }),
    { success: 'Versand bestätigt', error: 'Versand fehlgeschlagen' },
  )
}
</script>

<template>
  <div v-if="order" class="flex flex-col gap-lg" data-testid="admin-order-detail">
    <div class="flex flex-wrap items-center gap-md">
      <h2 class="text-heading-small">{{ order.orderNumber }}</h2>
      <PsOrderStatusBadge :status="order.status" data-testid="admin-order-status" />
      <PsBadge v-if="order.source === 'admin'" variant="info">Paylink</PsBadge>
      <PsBadge v-if="liveAssignment" variant="external" data-testid="order-external">
        Extern: {{ liveAssignment.provider.name }}
      </PsBadge>
      <a
        :href="order.orderUrl"
        target="_blank"
        rel="noopener"
        class="ml-auto text-caption text-brand hover:underline"
        data-testid="customer-order-link"
        >Kundenansicht öffnen</a
      >
    </div>

    <div class="grid gap-lg lg:grid-cols-2">
      <PsCard>
        <div class="flex items-center justify-between gap-md">
          <h3 class="text-label-medium">Positionen</h3>
          <PsButton
            v-if="order.items.some((i) => i.productId)"
            variant="ghost"
            size="sm"
            :aria-pressed="showParts"
            data-testid="toggle-parts"
            @click="showParts = !showParts"
          >
            {{ showParts ? 'Bauteile ausblenden' : 'Bauteile einblenden' }}
          </PsButton>
        </div>
        <ul class="mt-md flex flex-col gap-sm text-body-regular">
          <li v-for="item in order.items" :key="item.id">
            <div class="flex justify-between">
              <span>{{ item.quantity }}× {{ item.name }}</span>
              <PsPrice :cents="item.unitPriceCents * item.quantity" size="sm" />
            </div>
            <AdminItemColors :colors="item.colors" :personalization="item.personalization" />
            <table
              v-if="item.productId && showParts"
              class="mt-sm text-caption"
              :data-testid="`item-parts-${item.id}`"
            >
              <thead>
                <tr class="text-secondary">
                  <th class="pr-md text-left font-normal">Bauteil</th>
                  <th class="pr-md font-normal">in Fertigung</th>
                  <th class="font-normal">fertig</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(label, part) in PART_LABELS" :key="part">
                  <td class="pr-md">{{ label }}</td>
                  <td class="pr-md text-center">
                    <input
                      type="checkbox"
                      :aria-label="`${label} in Fertigung`"
                      :checked="partStatusOf(item, part) !== 'open'"
                      :disabled="!partsEditable || pending"
                      :data-testid="`part-${item.id}-${part}-in_progress`"
                      @change="
                        setPart(item.id, part, 'in_progress', $event.target as HTMLInputElement)
                      "
                    />
                  </td>
                  <td class="text-center">
                    <input
                      type="checkbox"
                      :aria-label="`${label} fertig`"
                      :checked="partStatusOf(item, part) === 'done'"
                      :disabled="!partsEditable || pending"
                      :data-testid="`part-${item.id}-${part}-done`"
                      @change="setPart(item.id, part, 'done', $event.target as HTMLInputElement)"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </li>
        </ul>
        <div
          v-if="order.christmasDeliveryCents > 0"
          class="mt-md flex justify-between text-label-medium text-brand"
          data-testid="order-christmas-delivery"
        >
          <span>🎄 Garantierte Lieferung vor Weihnachten</span>
          <PsPrice :cents="order.christmasDeliveryCents" />
        </div>
        <div class="mt-md flex justify-between border-t border-subtle pt-md text-label-medium">
          <span>Gesamt</span>
          <PsPrice :cents="order.totalCents" />
        </div>
        <div v-if="order.invoice" class="mt-md flex flex-wrap items-center gap-md">
          <p class="text-caption text-secondary" data-testid="invoice-status">
            Rechnung: {{ order.invoice.number }} —
            {{
              order.invoice.sentAt
                ? `versendet am ${new Date(order.invoice.sentAt).toLocaleString('de-DE')}`
                : 'noch nicht versendet'
            }}
          </p>
          <PsButton
            v-if="auth.can('orders:write')"
            variant="secondary"
            :disabled="pending"
            data-testid="resend-invoice"
            @click="resendInvoice"
          >
            Rechnung erneut senden
          </PsButton>
          <a
            v-if="order.status === 'cancelled' || order.status === 'refunded'"
            :href="`/api/admin/invoices/${order.invoice.id}/cancellation.pdf`"
            class="text-caption text-brand hover:underline"
            data-testid="cancellation-invoice-pdf"
            download
          >
            Stornorechnung {{ order.invoice.cancellationNumber ?? '' }} (PDF)
          </a>
        </div>
        <p
          v-for="inv in order.replacedInvoices"
          :key="inv.id"
          class="mt-sm text-caption text-secondary"
          data-testid="replaced-invoice"
        >
          Storniert: Rechnung
          <a
            :href="`/api/admin/invoices/${inv.id}/pdf`"
            class="text-brand hover:underline"
            download
          >
            {{ inv.number }}
          </a>
          —
          <a
            :href="`/api/admin/invoices/${inv.id}/cancellation.pdf`"
            class="text-brand hover:underline"
            download
          >
            Stornorechnung {{ inv.cancellationNumber }}
          </a>
        </p>
        <PsButton
          v-if="auth.can('orders:write')"
          class="mt-md"
          variant="secondary"
          :disabled="pending"
          data-testid="resend-confirmation"
          @click="resendConfirmation"
        >
          Bestellbestätigung erneut senden
        </PsButton>
        <PsButton
          v-if="itemsEditable"
          class="mt-md ml-md"
          variant="secondary"
          :disabled="pending"
          data-testid="edit-paylink-items"
          @click="openItems"
        >
          Positionen bearbeiten
        </PsButton>
        <PsButton
          v-if="
            auth.can('orders:write') &&
            ['awaiting_payment', 'awaiting_bank_transfer'].includes(order.status)
          "
          class="mt-md ml-md"
          variant="secondary"
          :disabled="pending"
          data-testid="resend-payment-link"
          @click="resendPaymentLink"
        >
          Zahlungslink erneut senden
        </PsButton>
      </PsCard>

      <PsCard>
        <h3 class="text-label-medium">
          Kunde<span v-if="order.deliveryAddress"> · Rechnungsadresse</span>
        </h3>
        <address class="mt-md text-body-regular not-italic text-secondary">
          {{ order.firstName }} {{ order.lastName }}<br />
          <template v-if="order.company">{{ order.company }}<br /></template>
          {{ order.street }}<br />
          {{ order.zip }} {{ order.city }}, {{ order.country }}<br />
          {{ order.email }}
        </address>
        <template v-if="order.deliveryAddress">
          <h3 class="mt-lg text-label-medium">Lieferadresse</h3>
          <address
            class="mt-sm text-body-regular not-italic text-secondary"
            data-testid="delivery-address"
          >
            {{ order.deliveryAddress.firstName }} {{ order.deliveryAddress.lastName }}<br />
            <template v-if="order.deliveryAddress.company"
              >{{ order.deliveryAddress.company }}<br
            /></template>
            {{ order.deliveryAddress.street }}<br />
            {{ order.deliveryAddress.zip }} {{ order.deliveryAddress.city }},
            {{ order.deliveryAddress.country }}
          </address>
        </template>
        <div v-if="auth.can('orders:write')" class="mt-md flex flex-wrap gap-sm">
          <PsButton
            v-if="!order.shippedAt"
            variant="secondary"
            :disabled="pending"
            data-testid="edit-delivery-address"
            @click="openDelivery"
          >
            Lieferadresse ändern
          </PsButton>
          <PsButton
            variant="secondary"
            :disabled="pending"
            data-testid="edit-email"
            @click="openEmail"
          >
            E-Mail ändern
          </PsButton>
        </div>
        <p class="mt-sm flex flex-wrap items-center gap-sm text-caption text-secondary">
          <span data-testid="carrier-email-consent">
            E-Mail an DHL:
            {{
              order.carrierEmailConsentAt
                ? `eingewilligt am ${new Date(order.carrierEmailConsentAt).toLocaleString('de-DE')}`
                : 'keine Einwilligung'
            }}
          </span>
          <PsButton
            v-if="order.carrierEmailConsentAt && auth.can('orders:write')"
            variant="secondary"
            :disabled="pending"
            data-testid="carrier-email-consent-withdraw"
            @click="withdrawCarrierEmailConsent"
          >
            Widerruf eintragen
          </PsButton>
        </p>
        <h3 class="mt-lg text-label-medium">Zahlungen</h3>
        <ul class="mt-sm text-body-regular text-secondary">
          <li v-for="p in order.payments" :key="p.id">{{ p.method }} — {{ p.status }}</li>
        </ul>
        <div
          v-if="openPaymentLink"
          class="mt-sm flex flex-wrap items-center gap-sm"
          data-testid="payment-link"
        >
          <a
            :href="openPaymentLink"
            target="_blank"
            rel="noopener"
            class="break-all text-caption text-brand hover:underline"
            >{{ openPaymentLink }}</a
          >
          <PsButton variant="secondary" data-testid="copy-payment-link" @click="copyPaymentLink"
            >Link kopieren</PsButton
          >
        </div>
        <template v-if="order.note">
          <h3 class="mt-lg text-label-medium">Notiz</h3>
          <p class="mt-sm whitespace-pre-line text-body-regular text-secondary">{{ order.note }}</p>
        </template>
        <template v-if="order.tickets.length">
          <h3 class="mt-lg text-label-medium">Support-Tickets</h3>
          <ul class="mt-sm text-body-regular" data-testid="order-tickets">
            <li v-for="ticketRow in order.tickets" :key="ticketRow.id">
              <NuxtLink :to="`/admin/tickets/${ticketRow.id}`" class="text-brand hover:underline">
                {{ ticketRow.ticketNumber }}
              </NuxtLink>
              <span class="text-secondary">
                — {{ ticketRow.subject }} ({{ ticketRow.status }})</span
              >
            </li>
          </ul>
        </template>
      </PsCard>
    </div>

    <PsCard v-if="order.trackingNumber" data-testid="order-tracking">
      <h3 class="text-label-medium">Versand</h3>
      <p class="mt-sm text-body-regular">
        {{ order.carrier?.toUpperCase() }} ·
        <a
          v-if="order.trackingUrl"
          :href="order.trackingUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="font-mono text-brand hover:underline"
          >{{ order.trackingNumber }}</a
        >
        <span v-else class="font-mono">{{ order.trackingNumber }}</span>
      </p>
      <div v-if="auth.can('orders:ship')" class="mt-md flex flex-wrap items-end gap-md">
        <PsInput
          v-model="trackingUrlDraft"
          label="Tracking-Link"
          name="editTrackingUrl"
          type="url"
          placeholder="https://"
        />
        <PsButton
          variant="secondary"
          :disabled="pending"
          data-testid="save-tracking-url"
          @click="updateOrder({ trackingUrl: trackingUrlDraft.trim() || null })"
        >
          Link speichern
        </PsButton>
      </div>
    </PsCard>

    <PsDialog v-model:open="itemsOpen" title="Positionen bearbeiten">
      <form
        class="flex flex-col gap-md"
        data-testid="paylink-items-form"
        @submit.prevent="saveItems"
      >
        <p class="text-caption text-secondary">
          Der bisherige Zahlungslink wird deaktiviert, der Kunde bekommt einen neuen Link per
          E-Mail.
        </p>
        <AdminPaylinkLines v-model="editLines" :locale="order.locale" />
        <PsInput
          v-model="editShippingEuros"
          label="Versand (€)"
          type="number"
          min="0"
          step="0.01"
          required
        />
        <div class="flex justify-between border-t border-subtle pt-md text-label-medium">
          <span>Gesamt</span>
          <PsPrice :cents="editTotalCents" data-testid="paylink-edit-total" />
        </div>
        <div class="flex gap-md">
          <PsButton type="submit" :disabled="pending" data-testid="paylink-items-save">
            Speichern &amp; neuen Link senden
          </PsButton>
          <PsButton variant="ghost" type="button" @click="itemsOpen = false">Abbrechen</PsButton>
        </div>
      </form>
    </PsDialog>

    <PsDialog v-model:open="deliveryOpen" title="Lieferadresse ändern">
      <form
        class="flex flex-col gap-md"
        data-testid="delivery-address-form"
        @submit.prevent="
          saveDelivery({ ...deliveryForm, company: deliveryForm.company.trim() || undefined })
        "
      >
        <p class="text-caption text-secondary">
          Die Rechnungsadresse bleibt unverändert. Packliste und Lieferschein werden neu erzeugt.
        </p>
        <div class="grid gap-md sm:grid-cols-2">
          <PsInput
            v-model="deliveryForm.firstName"
            label="Vorname"
            name="deliveryFirstName"
            required
          />
          <PsInput
            v-model="deliveryForm.lastName"
            label="Nachname"
            name="deliveryLastName"
            required
          />
        </div>
        <PsInput v-model="deliveryForm.company" label="Firma (optional)" name="deliveryCompany" />
        <PsInput
          v-model="deliveryForm.street"
          label="Straße und Hausnummer"
          name="deliveryStreet"
          required
        />
        <div class="grid gap-md sm:grid-cols-[8rem_1fr]">
          <PsInput v-model="deliveryForm.zip" label="PLZ" name="deliveryZip" required />
          <PsInput v-model="deliveryForm.city" label="Ort" name="deliveryCity" required />
        </div>
        <PsSelect v-model="deliveryForm.country" label="Land" :options="countryOptions" />
        <p
          v-if="deliveryShippingDiffers"
          class="text-caption text-primary"
          data-testid="delivery-shipping-hint"
        >
          Für dieses Land gelten andere Versandkosten ({{
            formatCents(calcShippingCents(order.subtotalCents, deliveryForm.country))
          }}
          statt bezahlter {{ formatCents(order.shippingCents) }}). Es wird nichts neu berechnet.
        </p>
        <p
          v-if="liveAssignment?.shareCustomerData"
          class="text-caption text-primary"
          data-testid="delivery-provider-hint"
        >
          {{ liveAssignment.provider.name }} versendet direkt und hat die alte Adresse bereits
          erhalten – bitte Auftrag erneut senden oder Anbieter informieren.
        </p>
        <div class="flex flex-wrap gap-md">
          <PsButton type="submit" :disabled="pending" data-testid="save-delivery-address">
            Speichern
          </PsButton>
          <PsButton
            v-if="order.deliveryAddress"
            variant="secondary"
            :disabled="pending"
            data-testid="remove-delivery-address"
            @click="saveDelivery(null)"
          >
            An Rechnungsadresse liefern
          </PsButton>
        </div>
      </form>
    </PsDialog>

    <PsDialog v-model:open="emailOpen" title="E-Mail ändern">
      <form class="flex flex-col gap-md" data-testid="email-form" @submit.prevent="saveEmail">
        <p class="text-caption text-secondary">
          Es wird nichts automatisch verschickt. Bestätigung oder Rechnung danach bei Bedarf erneut
          senden.
        </p>
        <PsInput
          v-model="emailDraft"
          label="E-Mail"
          name="editEmail"
          type="email"
          required
          :error="emailTypo ? `Tippfehler? Meintest du …@${emailTypo}` : undefined"
        />
        <div class="flex gap-md">
          <PsButton type="submit" :disabled="pending || !!emailTypo" data-testid="save-email">
            Speichern
          </PsButton>
          <PsButton variant="ghost" type="button" @click="emailOpen = false">Abbrechen</PsButton>
        </div>
      </form>
    </PsDialog>

    <PsDialog
      v-model:open="endOpen"
      :title="endStatus === 'refunded' ? 'Bestellung erstatten' : 'Bestellung stornieren'"
    >
      <div class="flex flex-col gap-md text-body-regular" data-testid="end-order-dialog">
        <p v-if="paidCents(true)">
          {{ formatCents(paidCents(true)) }} werden über Stripe automatisch an den Kunden
          zurückgebucht.
        </p>
        <p v-if="paidCents(false)">
          {{ formatCents(paidCents(false)) }} wurden per Überweisung/Bitcoin bezahlt und müssen
          manuell zurückgezahlt werden.
        </p>
        <p v-if="refundedCents">
          {{ formatCents(refundedCents) }} wurden bereits über Stripe erstattet.
        </p>
        <p v-if="!anyPayment">Es ist keine Zahlung eingegangen.</p>
        <p
          v-if="liveAssignment?.status === 'completed'"
          class="text-error"
          data-testid="end-order-provider-done"
        >
          {{ liveAssignment.provider.name }} hat den Auftrag bereits fertig gemeldet{{
            liveAssignment.shareCustomerData
              ? ' und versendet direkt an den Kunden – die Ware ist evtl. schon unterwegs'
              : ''
          }}. Der Anbieter wird nicht benachrichtigt.
        </p>
        <p v-if="order?.invoice">
          Rechnung {{ order.invoice.number }} wird per Stornorechnung aufgehoben.
        </p>
        <p v-if="order?.invoice || anyPayment">
          Der Kunde bekommt eine E-Mail{{ order?.invoice ? ' mit der Stornorechnung' : '' }}.
        </p>
        <PsButton :disabled="pending" data-testid="confirm-end-order" @click="confirmEnd">
          {{ endStatus === 'refunded' ? 'Erstatten' : 'Stornieren' }}
        </PsButton>
      </div>
    </PsDialog>

    <PsCard data-testid="order-internal-note">
      <h3 class="text-label-medium">Interne Notiz</h3>
      <p class="mt-xs text-caption text-secondary">Nur im Admin sichtbar, nie für Kunden.</p>
      <PsTextarea
        v-model="internalNote"
        label="Notiz"
        name="internalNote"
        :rows="4"
        class="mt-sm"
        :disabled="!auth.can('orders:write')"
      />
      <PsButton
        v-if="auth.can('orders:write')"
        class="mt-md"
        variant="secondary"
        :disabled="pending"
        data-testid="save-internal-note"
        @click="updateOrder({ internalNote: internalNote.trim() || null })"
      >
        Notiz speichern
      </PsButton>
    </PsCard>

    <PsCard
      v-if="liveAssignment || pastAssignments.length || canAssign"
      data-testid="external-production"
    >
      <h3 class="text-label-medium">Externe Fertigung</h3>
      <div v-if="liveAssignment" class="mt-md flex flex-col gap-sm text-body-regular">
        <div class="flex flex-wrap items-center gap-sm">
          <PsBadge variant="external">{{ liveAssignment.provider.name }}</PsBadge>
          <span data-testid="assignment-status">{{
            ASSIGNMENT_LABELS[liveAssignment.status]
          }}</span>
          <span v-if="liveAssignment.shareCustomerData" class="text-caption text-secondary"
            >· Direktversand (Kundendaten übermittelt)</span
          >
        </div>
        <p class="text-caption text-secondary">
          Vergeben am {{ new Date(liveAssignment.createdAt).toLocaleString('de-DE') }} —
          {{
            liveAssignment.emailSentAt
              ? `E-Mail versendet am ${new Date(liveAssignment.emailSentAt).toLocaleString('de-DE')}`
              : 'E-Mail noch nicht versendet'
          }}
        </p>
        <p v-if="liveAssignment.payoutCents !== undefined" class="text-caption text-secondary">
          Warenwert {{ formatCents(liveAssignment.baseCents ?? 0) }} ·
          {{ ((liveAssignment.rateBp ?? 0) / 100).toLocaleString('de-DE') }} % · Vergütung
          {{ formatCents(liveAssignment.payoutCents) }}
        </p>
        <p v-if="liveAssignment.note" class="whitespace-pre-line text-caption text-secondary">
          Hinweis: {{ liveAssignment.note }}
        </p>
        <div v-if="auth.can('provider-orders:write')" class="flex flex-wrap gap-sm">
          <PsButton
            v-if="liveAssignment.status === 'assigned'"
            variant="secondary"
            :disabled="pending"
            data-testid="assignment-completed"
            @click="setAssignmentStatus(liveAssignment.id, 'completed')"
            >Fertig gemeldet</PsButton
          >
          <PsButton
            v-if="liveAssignment.status === 'completed' && !liveAssignment.shareCustomerData"
            variant="secondary"
            :disabled="pending"
            data-testid="assignment-received"
            @click="setAssignmentStatus(liveAssignment.id, 'received')"
            >Ware eingegangen</PsButton
          >
          <PsButton
            variant="secondary"
            :disabled="pending"
            data-testid="assignment-resend"
            @click="resendAssignment(liveAssignment.id)"
            >Auftrag erneut senden</PsButton
          >
          <PsButton
            v-if="liveAssignment.status === 'assigned'"
            variant="ghost"
            :disabled="pending"
            data-testid="assignment-cancel"
            @click="setAssignmentStatus(liveAssignment.id, 'cancelled')"
            >Stornieren</PsButton
          >
        </div>
      </div>

      <form
        v-if="canAssign"
        class="mt-lg flex max-w-[36rem] flex-col gap-md border-t border-subtle pt-lg"
        data-testid="assign-provider-form"
        @submit.prevent="assignProvider"
      >
        <p class="text-label-medium">
          {{
            liveAssignment
              ? 'Neu vergeben (storniert den bisherigen Auftrag)'
              : 'An Anbieter vergeben'
          }}
        </p>
        <label class="flex flex-col gap-xs text-caption text-secondary">
          Anbieter
          <select
            v-model="assignForm.providerId"
            required
            class="rounded-card border border-subtle bg-surface-elevated px-md py-sm text-body-regular"
            data-testid="assign-provider"
          >
            <option value="" disabled>Bitte wählen</option>
            <option
              v-for="p in (providerOptions?.providers ?? []).filter(
                (x) => x.id !== liveAssignment?.provider.id,
              )"
              :key="p.id"
              :value="p.id"
            >
              {{ p.name }}
            </option>
          </select>
        </label>
        <PsInput
          v-if="auth.can('providers:write')"
          v-model="assignForm.ratePercent"
          label="Anteil vom Warenwert (%)"
          type="number"
          min="0"
          max="100"
          step="0.01"
          required
          data-testid="assign-rate"
        />
        <label class="flex cursor-pointer items-center gap-sm text-body-regular">
          <input
            v-model="assignForm.shareCustomerData"
            type="checkbox"
            data-testid="assign-share-customer"
          />
          Direktversand: Name und Lieferadresse des Kunden mitsenden
        </label>
        <label class="flex flex-col gap-xs text-caption text-secondary">
          Hinweis an den Anbieter (optional)
          <textarea
            v-model="assignForm.note"
            rows="2"
            maxlength="2000"
            class="rounded-card border border-subtle bg-surface-elevated px-md py-sm text-body-regular"
            data-testid="assign-note"
          />
        </label>
        <div>
          <PsButton
            type="submit"
            :disabled="pending || !assignForm.providerId"
            data-testid="assign-submit"
          >
            Vergeben und PDF senden
          </PsButton>
        </div>
      </form>

      <ul v-if="pastAssignments.length" class="mt-lg text-caption text-secondary">
        <li v-for="a in pastAssignments" :key="a.id">
          {{ a.provider.name }} — storniert (vergeben
          {{ new Date(a.createdAt).toLocaleDateString('de-DE') }})
        </li>
      </ul>
    </PsCard>

    <PsCard
      v-if="auth.can('orders:write') || auth.can('payments:write') || auth.can('orders:ship')"
    >
      <h3 class="text-label-medium">Aktionen</h3>
      <div class="mt-md flex flex-wrap items-center gap-md">
        <template v-if="auth.can('payments:write') && order.status === 'awaiting_bank_transfer'">
          <PsButton data-testid="mark-paid" @click="markPaid"
            >Zahlung erhalten (Überweisung)</PsButton
          >
        </template>
        <PsButton
          v-if="auth.can('orders:write') && reactivatable"
          variant="secondary"
          :disabled="pending"
          data-testid="reactivate"
          @click="reactivate"
        >
          Storno aufheben
        </PsButton>
        <template v-if="auth.can('orders:write')">
          <PsButton
            v-for="status in nextStatuses.filter((s) => s !== 'shipped')"
            :key="status"
            variant="secondary"
            :data-testid="`status-${status}`"
            @click="requestStatus(status)"
          >
            → {{ status }}
          </PsButton>
        </template>
      </div>

      <div
        v-if="auth.can('orders:ship') && nextStatuses.includes('shipped')"
        class="mt-lg flex flex-wrap items-end gap-md border-t border-subtle pt-lg"
        data-testid="shipping-form"
      >
        <PsSelect
          v-model="carrier"
          label="Versanddienstleister"
          :options="[
            { value: 'dhl', label: 'DHL' },
            { value: 'hermes', label: 'Hermes' },
          ]"
        />
        <PsInput v-model="trackingNumber" label="Sendungsnummer" name="trackingNumber" />
        <PsInput
          v-model="trackingUrl"
          label="Tracking-Link (optional)"
          name="trackingUrl"
          type="url"
          placeholder="https://"
        />
        <PsButton
          :disabled="pending || trackingNumber.length < 4"
          data-testid="ship-order"
          @click="ship"
        >
          Versand bestätigen
        </PsButton>
      </div>

      <div
        v-if="
          auth.can('orders:ship') &&
          (order.dhlLabel || (carrier === 'dhl' && nextStatuses.includes('shipped')))
        "
        class="mt-lg flex flex-wrap items-end gap-md border-t border-subtle pt-lg"
        data-testid="dhl-label"
      >
        <template v-if="order.dhlLabel?.active || !nextStatuses.includes('shipped')">
          <p class="text-body-regular">
            DHL-Label <span class="font-mono">{{ order.dhlLabel?.trackingNumber }}</span>
          </p>
          <PsButton variant="secondary" data-testid="dhl-label-print" @click="printDhlLabel">
            Label drucken
          </PsButton>
          <PsButton
            v-if="order.dhlLabel?.active"
            variant="secondary"
            :disabled="pending"
            data-testid="dhl-label-cancel"
            @click="cancelDhlLabel"
          >
            Label stornieren
          </PsButton>
        </template>
        <template v-else>
          <PsInput v-model="weightGrams" label="Gewicht (g)" name="weightGrams" type="number" />
          <PsButton
            :disabled="
              pending ||
              !(
                Number.isInteger(Number(weightGrams)) &&
                Number(weightGrams) >= 1 &&
                Number(weightGrams) <= 31500
              )
            "
            data-testid="dhl-label-create"
            @click="createDhlLabel"
          >
            DHL-Label erstellen
          </PsButton>
        </template>
      </div>
    </PsCard>
  </div>
</template>
