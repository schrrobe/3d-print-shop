<script setup lang="ts">
import type { TicketCategory, TicketPriority, TicketStatus } from '@print-shop/types'
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from '@print-shop/types'
import { TICKET_STATUS_TRANSITIONS } from '@print-shop/utils'
import {
  PsBadge,
  PsButton,
  PsCard,
  PsSelect,
  PsTextarea,
  PsTicketPriorityBadge,
  PsTicketStatusBadge,
} from '@print-shop/ui'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const route = useRoute()
const auth = useAdminAuthStore()
const ticketId = String(route.params.id)

interface AdminTicketDetail {
  id: string
  ticketNumber: string
  subject: string
  name: string
  email: string
  locale: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  createdAt: string
  order: { id: string; orderNumber: string; status: string } | null
  assignedTo: { id: string; name: string } | null
  replyDraft: string | null
  messages: {
    id: string
    authorType: 'customer' | 'staff'
    body: string
    createdAt: string
    user: { name: string } | null
  }[]
}

const { data, refresh } = await useFetch<{ ticket: AdminTicketDetail }>(
  `/api/admin/tickets/${ticketId}`,
  { credentials: 'include', server: false },
)
const { data: assigneeData } = await useFetch<{ users: { id: string; name: string }[] }>(
  '/api/admin/tickets/assignees',
  { credentials: 'include', server: false },
)

const ticket = computed(() => data.value?.ticket)
const nextStatuses = computed(() =>
  ticket.value ? TICKET_STATUS_TRANSITIONS[ticket.value.status] : [],
)
const assigneeOptions = computed(() => [
  { value: '', label: '— Niemand —' },
  ...(assigneeData.value?.users ?? []).map((u) => ({ value: u.id, label: u.name })),
])

const reply = ref('')
// Load the stored draft into the editor; refreshes that leave it unchanged keep what is being typed.
watch(
  () => ticket.value?.replyDraft,
  (draft) => {
    reply.value = draft ?? ''
  },
  { immediate: true },
)
const { run, pending: submitting } = useAdminAction({ refresh })

function saveDraft() {
  return run(
    () =>
      $fetch(`/api/admin/tickets/${ticketId}/draft`, {
        method: 'PUT',
        body: { body: reply.value },
        credentials: 'include',
      }),
    {
      success: reply.value.trim() ? 'Entwurf gespeichert' : 'Entwurf gelöscht',
      error: 'Entwurf speichern fehlgeschlagen',
    },
  )
}

async function sendReply() {
  const sent = await run(
    () =>
      $fetch(`/api/admin/tickets/${ticketId}/messages`, {
        method: 'POST',
        body: { body: reply.value },
        credentials: 'include',
      }),
    { success: 'Antwort gesendet', error: 'Antwort fehlgeschlagen' },
  )
  if (sent) reply.value = ''
}

function setStatus(status: TicketStatus) {
  return run(
    () =>
      $fetch(`/api/admin/tickets/${ticketId}/status`, {
        method: 'POST',
        body: { status },
        credentials: 'include',
      }),
    { success: `Status → ${status}`, error: 'Statuswechsel fehlgeschlagen' },
  )
}

function update(patch: { priority?: string; category?: string; assignedToId?: string | null }) {
  return run(
    () =>
      $fetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PATCH',
        body: patch,
        credentials: 'include',
      }),
    { success: 'Ticket aktualisiert', error: 'Aktualisierung fehlgeschlagen' },
  )
}
</script>

<template>
  <div v-if="ticket" class="flex flex-col gap-lg" data-testid="admin-ticket-detail">
    <div class="flex flex-wrap items-center gap-md">
      <h2 class="text-heading-small">{{ ticket.ticketNumber }}</h2>
      <PsTicketStatusBadge :status="ticket.status" data-testid="admin-ticket-status" />
      <PsTicketPriorityBadge v-if="ticket.priority !== 'normal'" :priority="ticket.priority" />
    </div>

    <div class="grid gap-lg lg:grid-cols-[2fr_1fr]">
      <div class="flex flex-col gap-lg">
        <PsCard>
          <h3 class="text-label-medium">{{ ticket.subject }}</h3>
          <div class="mt-md flex flex-col gap-md">
            <div
              v-for="message in ticket.messages"
              :key="message.id"
              class="rounded-card border border-subtle p-md"
              :class="message.authorType === 'staff' ? 'bg-surface' : 'bg-surface-elevated'"
              data-testid="admin-ticket-message"
            >
              <p class="text-caption text-secondary">
                {{
                  message.authorType === 'staff'
                    ? `Team${message.user ? ` · ${message.user.name}` : ''}`
                    : `Kunde · ${ticket.name}`
                }}
                · {{ new Date(message.createdAt).toLocaleString('de') }}
              </p>
              <p class="mt-sm text-body-regular whitespace-pre-line">{{ message.body }}</p>
            </div>
          </div>
        </PsCard>

        <PsCard v-if="auth.can('tickets:write') && ticket.status !== 'closed'">
          <div class="flex items-center gap-sm">
            <h3 class="text-label-medium">Antworten</h3>
            <PsBadge v-if="ticket.replyDraft" variant="warning" data-testid="admin-ticket-draft-badge">
              Entwurf, nicht gesendet
            </PsBadge>
          </div>
          <form class="mt-md flex flex-col gap-md" @submit.prevent="sendReply">
            <PsTextarea v-model="reply" label="Antwort an den Kunden" name="reply" required :rows="8" data-testid="admin-ticket-reply" />
            <div class="flex flex-wrap gap-sm">
              <PsButton type="submit" :disabled="submitting || reply.trim().length === 0" data-testid="admin-ticket-reply-submit">
                {{ ticket.replyDraft ? 'Entwurf freigeben & senden' : 'Antwort senden' }}
              </PsButton>
              <PsButton
                type="button"
                variant="secondary"
                :disabled="submitting || (reply.trim().length === 0 && !ticket.replyDraft)"
                data-testid="admin-ticket-draft-save"
                @click="saveDraft"
              >
                {{ reply.trim() || !ticket.replyDraft ? 'Als Entwurf speichern' : 'Entwurf löschen' }}
              </PsButton>
            </div>
          </form>
        </PsCard>
      </div>

      <div class="flex flex-col gap-lg">
        <PsCard>
          <h3 class="text-label-medium">Kunde</h3>
          <p class="mt-md text-body-regular">{{ ticket.name }}</p>
          <p class="text-body-regular text-secondary">{{ ticket.email }}</p>
          <p class="mt-sm text-caption text-secondary">
            Kategorie: {{ ticket.category }} · Sprache: {{ ticket.locale }} ·
            {{ new Date(ticket.createdAt).toLocaleDateString('de') }}
          </p>
          <p v-if="ticket.order" class="mt-md text-body-regular">
            Bestellung:
            <NuxtLink :to="`/admin/orders/${ticket.order.id}`" class="text-brand hover:underline" data-testid="ticket-order-link">
              {{ ticket.order.orderNumber }}
            </NuxtLink>
          </p>
        </PsCard>

        <PsCard v-if="auth.can('tickets:write')">
          <h3 class="text-label-medium">Aktionen</h3>
          <div class="mt-md flex flex-wrap gap-sm">
            <PsButton
              v-for="status in nextStatuses"
              :key="status"
              variant="secondary"
              size="sm"
              :data-testid="`ticket-status-${status}`"
              @click="setStatus(status)"
            >
              → {{ status }}
            </PsButton>
          </div>
          <div class="mt-lg flex flex-col gap-md border-t border-subtle pt-lg">
            <PsSelect
              :model-value="ticket.priority"
              label="Priorität"
              :options="TICKET_PRIORITIES.map((p) => ({ value: p, label: p }))"
              @update:model-value="update({ priority: $event })"
            />
            <PsSelect
              :model-value="ticket.category"
              label="Kategorie"
              :options="TICKET_CATEGORIES.map((c) => ({ value: c, label: c }))"
              @update:model-value="update({ category: $event })"
            />
            <PsSelect
              :model-value="ticket.assignedTo?.id ?? ''"
              label="Zugewiesen an"
              :options="assigneeOptions"
              data-testid="ticket-assignee"
              @update:model-value="update({ assignedToId: $event || null })"
            />
          </div>
        </PsCard>
      </div>
    </div>
  </div>
</template>
