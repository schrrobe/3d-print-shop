import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

// Node cannot load the workspace packages' TypeScript sources itself, Vite can.
const { ticketErrors } = (
  await runnerImport(fileURLToPath(new URL('../app/utils/ticketErrors.ts', import.meta.url)), {
    configFile: false,
    logLevel: 'error',
  })
).module

const valid = {
  name: 'Tina Ticket',
  email: 'tina@example.com',
  subject: 'Frage',
  message: 'Wie lange dauert der Versand?',
  category: 'other',
  orderNumber: undefined,
  locale: 'de',
}
const t = (key, params) => [key, ...Object.values(params)].join(' ')

test('accepts valid input', () => {
  assert.deepEqual(ticketErrors(valid, t), {})
})

test('names every field the API would reject, in page order', () => {
  const short = {
    ...valid,
    name: '  ',
    email: 'tina@example',
    subject: 'Hi',
    message: '   Hallo   ',
  }
  const errors = ticketErrors(short, t)
  assert.deepEqual(errors, {
    name: 'support.errors.name',
    email: 'shop.checkout.errors.emailFormat',
    subject: 'support.errors.tooShort 3',
    message: 'support.errors.tooShort 10',
  })
  const long = {
    ...valid,
    name: 'x'.repeat(151),
    subject: 'x'.repeat(201),
    orderNumber: 'x'.repeat(41),
    message: 'x'.repeat(4001),
  }
  assert.deepEqual(Object.entries(ticketErrors(long, t)), [
    ['name', 'support.errors.tooLong 150'],
    ['subject', 'support.errors.tooLong 200'],
    ['orderNumber', 'support.errors.tooLong 40'],
    ['message', 'support.errors.tooLong 4000'],
  ])
})

test('every locale has the messages', () => {
  const dir = new URL('../i18n/locales/', import.meta.url)
  for (const file of readdirSync(dir)) {
    const { support, shop } = JSON.parse(readFileSync(new URL(file, dir), 'utf8'))
    assert.ok(support.errors.name, file)
    assert.match(support.errors.tooShort, /\{min\}/, file)
    assert.match(support.errors.tooLong, /\{max\}/, file)
    assert.ok(shop.checkout.errors.emailFormat, file)
  }
})
