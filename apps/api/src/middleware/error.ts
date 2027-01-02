import { InvalidStatusTransitionError } from '@print-shop/utils'
import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { isProduction } from '../env.js'
import { redactUrls } from '../lib/error-log.js'

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export const notFound = (message = 'Not found') => new ApiError(404, message, 'not_found')
export const badRequest = (message: string, details?: unknown) =>
  new ApiError(400, message, 'bad_request', details)
export const unauthorized = (message = 'Unauthorized') => new ApiError(401, message, 'unauthorized')
export const forbidden = (message = 'Forbidden') => new ApiError(403, message, 'forbidden')
export const conflict = (message: string, details?: unknown) =>
  new ApiError(409, message, 'conflict', details)

// Logged as warn: client mistakes worth seeing. Not 401/404 (bots, expired
// sessions) and not 429 (every throttled request would flood the log).
const LOGGED_4XX = new Set([400, 403, 409, 413])

/**
 * Names of the invalid fields for the log, never their values. Record keys come from the
 * client, so anything that does not look like a field name or array index becomes `?`.
 */
function invalidFields(err: ZodError): string {
  const paths = err.issues.map((issue) =>
    issue.path
      .slice(0, 5)
      .map((p) => (typeof p === 'number' || /^[a-z]\w{0,29}$/i.test(p) ? p : '?'))
      .join('.'),
  )
  return [...new Set(paths)]
    .slice(0, 10)
    .map((path) => path || '(root)')
    .join(', ')
}

function reply(
  req: Request,
  res: Response,
  status: number,
  body: { error: string; message: string; details?: unknown },
  logSuffix = '',
) {
  // Deliberate ApiError >= 500 are upstream failures (DHL, mail), not bugs → warn too.
  // Unsigned webhook spam has no limiter; real webhook problems log their own [stripe] line.
  const logged =
    status >= 500 || (LOGGED_4XX.has(status) && !req.originalUrl.startsWith('/api/webhooks'))
  if (logged) {
    // Some routes carry tokens in the path; cap junk paths so floods stay small
    console.warn(
      `[api] ${req.method} ${redactUrls(req.path).slice(0, 200)}: ${status} ${body.message.replace(/\s+/g, ' ')}${logSuffix}`,
    )
  }
  res.status(status).json(body)
}

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  // If the response already started streaming (e.g. res.sendFile mid-transfer),
  // headers are sent and writing a JSON body would throw ERR_HTTP_HEADERS_SENT.
  // Hand off to Express's default handler, which just closes the connection.
  if (res.headersSent) return next(err)
  if (err instanceof ApiError) {
    return reply(req, res, err.status, {
      error: err.code ?? 'error',
      message: err.message,
      details: err.details,
    })
  }
  if (err instanceof ZodError) {
    return reply(
      req,
      res,
      400,
      { error: 'validation_error', message: 'Invalid request data', details: err.flatten() },
      ` (${invalidFields(err)})`,
    )
  }
  if (err instanceof InvalidStatusTransitionError) {
    return reply(req, res, 409, { error: 'invalid_transition', message: err.message })
  }
  // Multer file size / type errors
  if (typeof err === 'object' && err !== null && 'code' in err && err.code === 'LIMIT_FILE_SIZE') {
    return reply(req, res, 413, {
      error: 'file_too_large',
      message: 'File exceeds the 50 MB limit',
    })
  }
  // body-parser (malformed JSON, body over the limit): http-errors with a `type` and a 4xx.
  // Fixed messages: a JSON parse error quotes the raw body, which can hold personal data.
  if (
    err instanceof Error &&
    'type' in err &&
    typeof err.type === 'string' &&
    'status' in err &&
    (err.status === 400 || err.status === 413)
  ) {
    return err.status === 413
      ? reply(req, res, 413, { error: 'payload_too_large', message: 'Request body too large' })
      : reply(req, res, 400, { error: 'bad_request', message: 'Malformed request body' })
  }

  console.error(`[api] Unhandled error on ${req.method} ${redactUrls(req.path)}:`, err)
  res.status(500).json({
    error: 'internal_error',
    message: isProduction ? 'Internal server error' : String(err),
  })
}
