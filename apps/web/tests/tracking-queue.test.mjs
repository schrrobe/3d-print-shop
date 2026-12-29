import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

// Node cannot load the workspace packages' TypeScript sources itself, Vite can.
const load = async (path) => {
  const file = fileURLToPath(new URL(path, import.meta.url))
  return (await runnerImport(file, { configFile: false, logLevel: 'error' })).module
}
const { acceptAllConsent, CONSENT_STORAGE_KEY, rejectAllConsent } = await load(
  '../../../packages/utils/src/consent.ts',
)
const { parseTrackBatch } = await load('../../../packages/validators/src/track.ts')
const { createTracker } = await load('../app/utils/tracking/queue.ts')

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  }
}

/** Enabled tracker plus the bodies it posts; `localStorage` is what the browser offers. */
function setup(t, localStorage) {
  const events = { addEventListener() {}, removeEventListener() {} }
  globalThis.window = {
    ...events,
    localStorage,
    sessionStorage: memoryStorage(),
    location: { href: 'https://shop.test/', pathname: '/' },
  }
  globalThis.document = { ...events, cookie: '', referrer: '' }
  const sent = []
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    sent.push(JSON.parse(init.body))
    return new Response(null, { status: 202 })
  })
  const tracker = createTracker()
  tracker.enable()
  t.after(() => tracker.disable())
  return { tracker, sent }
}

test('sends a batch the API accepts while consent is stored', async (t) => {
  const localStorage = memoryStorage()
  localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(acceptAllConsent()))
  const { tracker, sent } = setup(t, localStorage)
  tracker.track('page_view')
  await tracker.flush()
  assert.equal(sent.length, 1)
  assert.equal(parseTrackBatch(sent[0]).batch.events.length, 1)
})

test('sends nothing once another tab withdrew consent, and resumes when it is granted', async (t) => {
  const localStorage = memoryStorage()
  localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(acceptAllConsent()))
  const { tracker, sent } = setup(t, localStorage)
  localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(rejectAllConsent()))
  tracker.track('page_view')
  await tracker.flush()
  for (const batch of sent) assert.doesNotThrow(() => parseTrackBatch(batch))
  assert.equal(sent.length, 0)

  localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(acceptAllConsent()))
  tracker.track('view_item')
  await tracker.flush()
  assert.deepEqual(
    sent.flatMap((batch) => batch.events.map((event) => event.name)),
    ['view_item'],
  )
})

test('sends nothing when the browser blocks localStorage', async (t) => {
  const blocked = () => {
    throw new Error('blocked')
  }
  const { tracker, sent } = setup(t, { getItem: blocked, setItem: blocked, removeItem: blocked })
  tracker.track('page_view')
  await tracker.flush()
  assert.equal(sent.length, 0)
})
