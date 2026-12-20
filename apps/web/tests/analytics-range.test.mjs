import assert from 'node:assert/strict'
import test from 'node:test'
import { analyticsRange } from '../app/utils/analyticsRange.ts'

test('a single day spans its whole local day', () => {
  const range = analyticsRange('2026-12-16', '2026-12-16')
  assert.ok(range)
  assert.ok(range.from < range.to)
  assert.equal(new Date(range.to).getTime() - new Date(range.from).getTime(), 86_400_000 - 1)
})

test('inverted ranges are rejected instead of being sent to the API', () => {
  assert.equal(analyticsRange('2026-12-16', '2026-12-11'), null)
  // Chrome emits partial years while the user is still typing the year.
  assert.equal(analyticsRange('2026-12-11', '0002-12-16'), null)
})

test('a half-typed `from` year is rejected although it sorts before `to`', () => {
  for (const year of ['0002', '0020', '0202']) {
    assert.equal(analyticsRange(`${year}-12-11`, '2026-12-16'), null)
  }
})

test('empty or unparsable days are rejected', () => {
  assert.equal(analyticsRange('', '2026-12-16'), null)
  assert.equal(analyticsRange('2026-12-11', 'nope'), null)
})
