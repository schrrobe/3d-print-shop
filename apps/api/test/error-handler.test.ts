import type { Server } from 'node:http'
import { InvalidStatusTransitionError } from '@print-shop/utils'
import express from 'express'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { ApiError, errorHandler } from '../src/middleware/error.js'

const throwers: Record<string, () => unknown> = {
  '400': () => new ApiError(400, 'bad'),
  forged: () => new ApiError(400, 'missing\n[api] forged'),
  zod: () => z.object({ a: z.string() }).safeParse({}).error,
  zodFields: () =>
    z
      .object({ subject: z.string().min(3), items: z.array(z.object({ quantity: z.number() })) })
      .safeParse({ subject: 'Hi', items: [{ quantity: 'max@example.com' }] }).error,
  zodKeys: () =>
    z.record(z.number()).safeParse({
      'max@example.com': 'x',
      'a\n[api] forged': 'x',
      '0170123456': 'x',
      ['k'.repeat(31)]: 'x',
      ok: 'x',
    }).error,
  zodMany: () =>
    z
      .record(z.number())
      .safeParse(Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`key${i}`, 'x']))).error,
  zodRoot: () => z.object({}).strict().safeParse({ 'Max Muster': 1 }).error,
  '403': () => new ApiError(403, 'nope'),
  '409': () => new ApiError(409, 'taken'),
  transition: () => new InvalidStatusTransitionError('paid', 'pending'),
  '413': () => Object.assign(new Error('too big'), { code: 'LIMIT_FILE_SIZE' }),
  '401': () => new ApiError(401, 'who'),
  '404': () => new ApiError(404, 'gone'),
  '429': () => new ApiError(429, 'slow down'),
  '500': () => new Error('kaputt'),
  // res.sendFile on a missing file: http-error with expose but no body-parser `type`
  send404: () =>
    Object.assign(new Error('ENOENT: /app/uploads/x.pdf'), { status: 404, expose: true }),
}

let server: Server
let baseUrl: string

beforeAll(async () => {
  const app = express()
  app.get('/boom/:kind', (req) => {
    throw throwers[req.params.kind]!()
  })
  app.post('/json', express.json({ limit: '10b' }), (_req, res) => res.end())
  app.get('/api/quotes/:token/decline', () => {
    throw new ApiError(409, 'Quote already declined')
  })
  app.post('/api/webhooks/stripe', () => {
    throw new ApiError(400, 'Webhook verification failed')
  })
  app.use(errorHandler)
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('No server port')
  baseUrl = `http://127.0.0.1:${address.port}`
})

afterAll(() => server.close())
afterEach(() => vi.restoreAllMocks())

async function hit(kind: string) {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const res = await fetch(`${baseUrl}/boom/${kind}?token=secret`)
  return { status: res.status, warn, error }
}

describe('errorHandler logging', () => {
  it.each([
    ['400', 400],
    ['zod', 400],
    ['403', 403],
    ['409', 409],
    ['transition', 409],
    ['413', 413],
  ])('%s → warn without the query string', async (kind, status) => {
    const r = await hit(kind)
    expect(r.status).toBe(status)
    expect(r.warn).toHaveBeenCalledOnce()
    expect(r.warn.mock.calls[0]![0]).toMatch(new RegExp(`^\\[api\\] GET /boom/${kind}: ${status} `))
    expect(r.warn.mock.calls[0]![0]).not.toContain('secret')
    expect(r.error).not.toHaveBeenCalled()
  })

  it.each(['401', '404', '429'])('%s → not logged', async (kind) => {
    const r = await hit(kind)
    expect(r.status).toBe(Number(kind))
    expect(r.warn).not.toHaveBeenCalled()
    expect(r.error).not.toHaveBeenCalled()
  })

  it('unexpected error → 500 as error', async () => {
    const r = await hit('500')
    expect(r.status).toBe(500)
    expect(r.error).toHaveBeenCalledWith(
      '[api] Unhandled error on GET /boom/500:',
      expect.any(Error),
    )
    expect(r.warn).not.toHaveBeenCalled()
  })

  it('body-parser errors keep their 4xx with fixed messages (no raw body echo)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const post = (body: string) =>
      fetch(`${baseUrl}/json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
      })
    const bad = await post('Max Muster')
    expect(bad.status).toBe(400)
    expect(await bad.json()).toMatchObject({ message: 'Malformed request body' })
    expect((await post(JSON.stringify({ a: 'x'.repeat(50) }))).status).toBe(413)
    expect(warn.mock.calls.map((c) => c[0])).toEqual([
      '[api] POST /json: 400 Malformed request body',
      '[api] POST /json: 413 Request body too large',
    ])
  })

  it('other http-errors stay a generic 500 (no storage path leak)', async () => {
    const r = await hit('send404')
    expect(r.status).toBe(500)
    expect(r.error).toHaveBeenCalledOnce()
  })

  it('redacts tokens in the path', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await fetch(`${baseUrl}/api/quotes/${'aB3_-'.repeat(8)}/decline`)
    expect(warn).toHaveBeenCalledWith(
      '[api] GET /api/quotes/:token/decline: 409 Quote already declined',
    )
  })

  it('flattens newlines in the logged message', async () => {
    const r = await hit('forged')
    expect(r.warn).toHaveBeenCalledWith('[api] GET /boom/forged: 400 missing [api] forged')
  })

  it.each([
    ['zodFields', 'subject, items.0.quantity'],
    ['zodKeys', '?, ok'],
    ['zodMany', Array.from({ length: 10 }, (_, i) => `key${i}`).join(', ')],
    ['zodRoot', '(root)'],
  ])('%s → names the invalid fields, never values or odd keys', async (kind, fields) => {
    const r = await hit(kind)
    expect(r.warn).toHaveBeenCalledWith(
      `[api] GET /boom/${kind}: 400 Invalid request data (${fields})`,
    )
  })

  it('does not log webhook 4xx (unsigned spam has no limiter)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect((await fetch(`${baseUrl}/api/webhooks/stripe`, { method: 'POST' })).status).toBe(400)
    expect(warn).not.toHaveBeenCalled()
  })
})
