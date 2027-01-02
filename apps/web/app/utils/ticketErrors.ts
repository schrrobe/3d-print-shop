import { ticketCreateSchema } from '@print-shop/validators'

/** Support form fields in page order, so the first key of the result is the first field to fix. */
const TICKET_FIELDS = ['name', 'email', 'subject', 'orderNumber', 'message'] as const
export type TicketErrors = Partial<Record<(typeof TICKET_FIELDS)[number], string>>

/** Checks the request body against the API's own schema; returns one translated message per field. */
export function ticketErrors(
  body: unknown,
  t: (key: string, params: Record<string, unknown>) => string,
): TicketErrors {
  const issues = ticketCreateSchema.safeParse(body).error?.issues ?? []
  const errors: TicketErrors = {}
  for (const field of TICKET_FIELDS) {
    const issue = issues.find((i) => i.path[0] === field)
    if (!issue) continue
    if (issue.code === 'too_big')
      errors[field] = t('support.errors.tooLong', { max: issue.maximum })
    else if (field === 'name') errors[field] = t('support.errors.name', {})
    else if (issue.code === 'too_small')
      errors[field] = t('support.errors.tooShort', { min: issue.minimum })
    else errors[field] = t('shop.checkout.errors.emailFormat', {})
  }
  return errors
}
