import { expect, test } from '@playwright/test'
import { adminApiContext, apiContext, createTicketViaApi } from '../helpers/api.js'
import { gotoHydrated } from '../helpers/hydration.js'
import { AdminPage } from '../pages/admin.js'
import { ShopPage } from '../pages/shop.js'

const SUPPORT_EMAIL = 'support@example.com'
const SUPPORT_PASSWORD = 'admin-dev-password'

async function emailsFor(to: string): Promise<string[]> {
  const ctx = await apiContext()
  const response = await ctx.get(`/api/dev/emails?to=${encodeURIComponent(to)}`)
  const data = (await response.json()) as { emails: { template: string }[] }
  await ctx.dispose()
  return data.emails.map((e) => e.template)
}

/** Admin-side lookup of a ticket by its number (list endpoint + filter in JS). */
async function ticketByNumber(ticketNumber: string): Promise<{ id: string; status: string }> {
  const admin = await adminApiContext()
  const response = await admin.get('/api/admin/tickets')
  const data = (await response.json()) as { tickets: { id: string; ticketNumber: string; status: string }[] }
  await admin.dispose()
  const ticket = data.tickets.find((t) => t.ticketNumber === ticketNumber)
  if (!ticket) throw new Error(`Ticket ${ticketNumber} not found via admin API`)
  return ticket
}

test.describe('support tickets', () => {
  test('customer creates a ticket via the form and sees the thread on the token page', async ({ page }) => {
    const email = `ticket-ui-${Date.now()}@example.com`
    const shop = new ShopPage(page)
    await gotoHydrated(page, '/support')
    await shop.acceptConsent()

    await page.locator('input[name="name"]').fill('Tina Ticket')
    await page.locator('input[name="email"]').fill(email)
    await page.locator('input[name="subject"]').fill('Frage zur Lieferung')
    await page.getByTestId('support-category').selectOption('shipping')
    await page.locator('textarea[name="message"]').fill('Hallo, wie lange dauert der Versand nach Österreich?')
    await page.getByTestId('support-submit').click()

    await expect(page.getByTestId('support-success')).toBeVisible()
    const ticketNumber = (await page.getByTestId('support-ticket-number').textContent()) ?? ''
    expect(ticketNumber).toMatch(/^TIC-\d{4}-[0-9A-HJKMNP-TV-Z]{6}$/)

    await page.getByTestId('support-ticket-link').click()
    await page.waitForURL(/\/support\/ticket\//)
    await expect(page.getByTestId('ticket-page')).toBeVisible()
    await expect(page.getByTestId('ticket-message')).toHaveCount(1)
    await expect(page.getByTestId('ticket-message').first()).toContainText('Versand nach Österreich')
    await expect(page.getByTestId('ticket-status')).toContainText('Offen')

    expect(await emailsFor(email)).toContain('ticket_created')
  })

  test('names the invalid fields and submits once they are fixed', async ({ page }) => {
    const shop = new ShopPage(page)
    await gotoHydrated(page, '/support')
    await shop.acceptConsent()

    const subject = page.locator('input[name="subject"]')
    const message = page.locator('textarea[name="message"]')
    await page.locator('input[name="name"]').fill('Tina Ticket')
    await page.locator('input[name="email"]').fill(`ticket-fix-${Date.now()}@example.com`)
    await subject.fill('Hi')
    await message.fill('Hallo')
    await page.getByTestId('support-submit').click()

    await expect(page.getByText('Bitte gib mindestens 3 Zeichen ein.')).toBeVisible()
    await expect(page.getByText('Bitte gib mindestens 10 Zeichen ein.')).toBeVisible()
    await expect(subject).toBeFocused()

    await subject.fill('Frage zur Lieferung')
    await message.fill('Wie lange dauert der Versand?')
    await page.getByTestId('support-submit').click()
    await expect(page.getByTestId('support-success')).toBeVisible()
  })

  test('links the order only when order number and email match', async () => {
    const linked = await createTicketViaApi('kunde1@example.com', {
      orderNumber: 'PS-2026-00000001',
    })
    expect(linked.ticketNumber).toMatch(/^TIC-/)
    const ctx = await apiContext()
    const linkedView = (await (await ctx.get(`/api/tickets/${linked.accessToken}`)).json()) as {
      ticket: { orderNumber: string | null }
    }
    expect(linkedView.ticket.orderNumber).toBe('PS-2026-00000001')

    const unlinked = await createTicketViaApi(`wrong-mail-${Date.now()}@example.com`, {
      orderNumber: 'PS-2026-00000001',
    })
    const unlinkedView = (await (await ctx.get(`/api/tickets/${unlinked.accessToken}`)).json()) as {
      ticket: { orderNumber: string | null }
    }
    expect(unlinkedView.ticket.orderNumber).toBeNull()
    await ctx.dispose()
  })

  test('admin replies, sets waiting_customer; customer reply reopens; closing locks the thread', async ({ page }) => {
    const email = `ticket-flow-${Date.now()}@example.com`
    const { ticketNumber, accessToken } = await createTicketViaApi(email)
    const { id } = await ticketByNumber(ticketNumber)

    const admin = new AdminPage(page)
    await admin.login()
    await gotoHydrated(page, `/admin/tickets/${id}`)
    await expect(page.getByTestId('admin-ticket-detail')).toBeVisible()

    // Staff reply → status in_progress + customer notification
    await page.getByTestId('admin-ticket-reply').locator('textarea').fill('Hallo, wir prüfen das und melden uns!')
    await page.getByTestId('admin-ticket-reply-submit').click()
    await expect(page.getByTestId('admin-ticket-status')).toContainText('in_progress')
    await expect
      .poll(async () => emailsFor(email), { timeout: 10_000 })
      .toEqual(expect.arrayContaining(['ticket_reply']))

    // Explicit transition → waiting_customer
    await page.getByTestId('ticket-status-waiting_customer').click()
    await expect(page.getByTestId('admin-ticket-status')).toContainText('waiting_customer')

    // Customer replies on the token page → ticket reopens to in_progress
    await gotoHydrated(page, `/support/ticket/${accessToken}`)
    await new ShopPage(page).acceptConsent()
    await expect(page.getByTestId('ticket-message')).toHaveCount(2)
    await page.getByTestId('ticket-reply-input').locator('textarea').fill('Danke, ich warte auf eure Rückmeldung.')
    await page.getByTestId('ticket-reply-submit').click()
    await expect(page.getByTestId('ticket-message')).toHaveCount(3)
    expect((await ticketByNumber(ticketNumber)).status).toBe('in_progress')

    // Admin closes → public page hides the reply form
    const adminCtx = await adminApiContext()
    const close = await adminCtx.post(`/api/admin/tickets/${id}/status`, { data: { status: 'closed' } })
    expect(close.ok()).toBe(true)
    await adminCtx.dispose()

    await gotoHydrated(page, `/support/ticket/${accessToken}`)
    await expect(page.getByTestId('ticket-closed-note')).toBeVisible()
    await expect(page.getByTestId('ticket-reply-submit')).toBeHidden()
  })

  test('reply draft stays internal until it is approved and sent', async ({ page }) => {
    const email = `ticket-draft-${Date.now()}@example.com`
    const { ticketNumber, accessToken } = await createTicketViaApi(email)
    const { id } = await ticketByNumber(ticketNumber)

    // Draft via API (the way the AI assistant will write it)
    const adminCtx = await adminApiContext()
    const saved = await adminCtx.put(`/api/admin/tickets/${id}/draft`, {
      data: { body: 'Hallo, Ihr Paket ist unterwegs.' },
    })
    expect(await saved.json()).toEqual({ replyDraft: 'Hallo, Ihr Paket ist unterwegs.' })
    await adminCtx.dispose()

    // Customer sees nothing, no email went out
    const ctx = await apiContext()
    const view = (await (await ctx.get(`/api/tickets/${accessToken}`)).json()) as {
      ticket: Record<string, unknown> & { messages: unknown[] }
    }
    expect(view.ticket.messages).toHaveLength(1)
    expect(JSON.stringify(view)).not.toContain('Paket ist unterwegs')
    await ctx.dispose()
    expect(await emailsFor(email)).not.toContain('ticket_reply')

    // Staff opens the ticket: draft is in the editor, approve sends it and clears the draft
    const admin = new AdminPage(page)
    await admin.login()
    await gotoHydrated(page, `/admin/tickets/${id}`)
    await expect(page.getByTestId('admin-ticket-draft-badge')).toBeVisible()
    const editor = page.getByTestId('admin-ticket-reply').locator('textarea')
    await expect(editor).toHaveValue('Hallo, Ihr Paket ist unterwegs.')
    await editor.fill('Hallo, Ihr Paket ist seit heute unterwegs.')
    await page.getByTestId('admin-ticket-reply-submit').click()

    await expect(page.getByTestId('admin-ticket-message')).toHaveCount(2)
    await expect(page.getByTestId('admin-ticket-message').last()).toContainText('seit heute unterwegs')
    await expect(page.getByTestId('admin-ticket-draft-badge')).toBeHidden()
    await expect(editor).toHaveValue('')
    await expect
      .poll(async () => emailsFor(email), { timeout: 10_000 })
      .toEqual(expect.arrayContaining(['ticket_reply']))
  })

  test('admin list shows seeded tickets with filters and assignment', async ({ page }) => {
    const admin = new AdminPage(page)
    await admin.login()
    await gotoHydrated(page, '/admin/tickets')
    await expect(page.getByTestId('admin-tickets')).toBeVisible()
    await expect(page.getByText('TIC-2026-00001')).toBeVisible()

    await page.getByTestId('ticket-status-filter').selectOption('in_progress')
    await expect(page.getByText('TIC-2026-00002')).toBeVisible()
    await expect(page.getByText('TIC-2026-00001')).toBeHidden()
    // seeded ticket 2 is assigned to the support user
    await expect(page.getByText('Sami Support')).toBeVisible()
  })

  test('support role can access and answer tickets (RBAC)', async ({ page }) => {
    const email = `ticket-rbac-${Date.now()}@example.com`
    const { ticketNumber } = await createTicketViaApi(email)
    const { id } = await ticketByNumber(ticketNumber)

    const admin = new AdminPage(page)
    await admin.login(SUPPORT_EMAIL, SUPPORT_PASSWORD)
    await gotoHydrated(page, '/admin/tickets')
    await expect(page.getByTestId('admin-tickets')).toBeVisible()

    await gotoHydrated(page, `/admin/tickets/${id}`)
    await page.getByTestId('admin-ticket-reply').locator('textarea').fill('Antwort vom Support-Team (RBAC-Test).')
    await page.getByTestId('admin-ticket-reply-submit').click()
    await expect(page.getByTestId('admin-ticket-status')).toContainText('in_progress')
  })

  test('invalid token shows 404', async ({ page }) => {
    const response = await page.goto('/support/ticket/not-a-real-token')
    expect(response?.status()).toBe(404)
  })

  test('inbound email reply lands in the thread, strips quotes and reopens', async ({ request }) => {
    const email = `ticket-inbound-${Date.now()}@example.com`
    const { ticketNumber, accessToken } = await createTicketViaApi(email)
    const { id } = await ticketByNumber(ticketNumber)

    const adminCtx = await adminApiContext()
    await adminCtx.post(`/api/admin/tickets/${id}/status`, { data: { status: 'waiting_customer' } })

    // Simulated inbound mail with quoted history → quote stripped, status reopened
    const inbound = await request.post('http://localhost:3001/api/dev/inbound-ticket-email', {
      data: {
        token: accessToken,
        text: 'Danke, hier die Info!\n\nAm 03.07.2026 um 10:00 schrieb Print Shop Support:\n> alte Nachricht',
      },
    })
    expect(await inbound.json()).toEqual({
      outcome: 'created',
      ticketId: id,
      status: 'in_progress',
    })

    const ctx = await apiContext()
    const view = (await (await ctx.get(`/api/tickets/${accessToken}`)).json()) as {
      ticket: { status: string; messages: { authorType: string; body: string }[] }
    }
    expect(view.ticket.status).toBe('in_progress')
    const last = view.ticket.messages.at(-1)!
    expect(last.authorType).toBe('customer')
    expect(last.body).toBe('Danke, hier die Info!')
    await ctx.dispose()

    // Auto-reply headers → skipped, no new message
    const autoReply = await request.post('http://localhost:3001/api/dev/inbound-ticket-email', {
      data: { token: accessToken, text: 'Bin im Urlaub', headers: { 'Auto-Submitted': 'auto-replied' } },
    })
    expect(await autoReply.json()).toEqual({ outcome: 'skipped', reason: 'auto_reply' })

    // Closed ticket → skipped
    await adminCtx.post(`/api/admin/tickets/${id}/status`, { data: { status: 'closed' } })
    const closed = await request.post('http://localhost:3001/api/dev/inbound-ticket-email', {
      data: { token: accessToken, text: 'Noch eine Frage!' },
    })
    expect(await closed.json()).toEqual({ outcome: 'skipped', reason: 'ticket_closed' })
    await adminCtx.dispose()

    // ticket_created mail carries the replyTo field in the dev log payload
    const mailCtx = await apiContext()
    const log = (await (
      await mailCtx.get(`/api/dev/emails?to=${encodeURIComponent(email)}&template=ticket_created`)
    ).json()) as { emails: { payload: { replyTo: string | null } }[] }
    expect(log.emails[0]!.payload).toHaveProperty('replyTo')
    await mailCtx.dispose()
  })
})
