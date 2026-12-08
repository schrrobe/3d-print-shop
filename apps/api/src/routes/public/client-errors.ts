import { Router } from 'express'
import { z } from 'zod'
import { redactUrls } from '../../lib/error-log.js'
import { clientErrorLimiter } from '../../middleware/rate-limit.js'
import { isBot } from '../../services/sales-channels.js'

export const clientErrorsRouter = Router()

const clientErrorSchema = z.object({
  source: z.enum(['web', 'ssr']),
  message: z.string().min(1).max(500),
  stack: z.string().max(4000).optional(),
  path: z
    .string()
    .max(500)
    .regex(/^\/\S*$/)
    .optional(),
})

/** Browser and Nuxt-SSR errors → the admin error log (via the patched console.error). */
clientErrorsRouter.post('/', clientErrorLimiter, (req, res, next) => {
  try {
    // Bots are dropped before validation, so their junk never reaches the log as a 400 either
    if (isBot(req.get('user-agent'))) {
      res.status(204).end()
      return
    }
    const { source, message, stack, path } = clientErrorSchema.parse(req.body)
    // Tokens hide in paths, query strings and fetch-error URLs; a newline in the
    // message could fake a second log line. Error arg: its message joins the line,
    // its stack lands in its own column.
    const err = new Error(redactUrls(message).replace(/\s+/g, ' '))
    err.stack = stack ? redactUrls(stack) : ''
    console.error(`[${source}] ${path ? redactUrls(path) : '?'}:`, err)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})
