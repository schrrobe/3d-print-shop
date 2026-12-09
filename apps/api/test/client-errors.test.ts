import type { Server } from 'node:http'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('../src/lib/prisma.js', () => ({ prisma: {} }))

const { createApp } = await import('../src/app.js')
const { installErrorLog } = await import('../src/lib/error-log.js')

let server: Server
let baseUrl: string

beforeAll(async () => {
  server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('No server port')
  baseUrl = `http://127.0.0.1:${address.port}`
})

afterAll(() => server.close())

const { warn, error } = console
afterEach(() => {
  console.warn = warn
  console.error = error
})

/** Captures what installErrorLog would persist for each request. */
function captureLog() {
  console.warn = () => {}
  console.error = () => {}
  const sink = vi.fn().mockResolvedValue(undefined)
  installErrorLog(sink)
  return sink
}

const post = (body: unknown, ua = 'Mozilla/5.0 (Macintosh) Firefox/140.0') =>
  fetch(`${baseUrl}/api/client-errors`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': ua },
    body: JSON.stringify(body),
  })

describe('POST /api/client-errors', () => {
  it('logs browser errors as error with context web, stack in its own column', async () => {
    const sink = captureLog()
    const res = await post({
      source: 'web',
      message: 'x is undefined',
      stack: 'TypeError: x\n  at a.js:1',
      path: '/checkout?token=abc',
    })
    expect(res.status).toBe(204)
    expect(sink).toHaveBeenCalledWith({
      level: 'error',
      context: 'web',
      message: '[web] /checkout: x is undefined',
      stack: 'TypeError: x\n  at a.js:1',
    })
  })

  it('uses context ssr and ? for a missing path', async () => {
    const sink = captureLog()
    expect((await post({ source: 'ssr', message: 'render failed' }, 'kaliberbox-ssr')).status).toBe(
      204,
    )
    expect(sink).toHaveBeenCalledWith({
      level: 'error',
      context: 'ssr',
      message: '[ssr] ?: render failed',
      stack: null,
    })
  })

  it('redacts tokens in path, message and stack and flattens newlines', async () => {
    const sink = captureLog()
    const token = 'Zx9_-'.repeat(8)
    await post({
      source: 'web',
      message: `[GET] "/api/orders/PS-1?token=abc": <no response>\n[stripe] fake`,
      stack: `Error\n  at /portal/${token}/x`,
      path: `/portal/${token}`,
    })
    expect(sink).toHaveBeenCalledWith({
      level: 'error',
      context: 'web',
      message: '[web] /portal/:token: [GET] "/api/orders/PS-1": <no response> [stripe] fake',
      stack: 'Error\n  at /portal/:token/x',
    })
  })

  it('drops bots without logging', async () => {
    const sink = captureLog()
    expect((await post({ source: 'web', message: 'boom' }, 'Googlebot/2.1')).status).toBe(204)
    expect((await post({ nonsense: true }, '')).status).toBe(204)
    expect(sink).not.toHaveBeenCalled()
  })

  it.each([
    { source: 'mobile', message: 'boom' },
    { source: 'web', message: '' },
    { source: 'web', message: 'x'.repeat(501) },
    { source: 'web', message: 'boom', stack: 'x'.repeat(4001) },
    { source: 'web', message: 'boom', path: '/' + 'x'.repeat(500) },
    { source: 'web', message: 'boom', path: '/a\n[stripe] x' },
  ])('rejects invalid reports with 400 (%#)', async (body) => {
    const sink = captureLog()
    expect((await post(body)).status).toBe(400)
    expect(sink).not.toHaveBeenCalledWith(expect.objectContaining({ level: 'error' }))
  })
})
