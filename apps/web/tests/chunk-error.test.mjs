import assert from 'node:assert/strict'
import test from 'node:test'
import { isChunkLoadError } from '../app/utils/chunkError.ts'

test('recognises failed dynamic imports in every browser wording', () => {
  for (const message of [
    'Importing a module script failed.',
    'Failed to fetch dynamically imported module: https://kaliberbox.de/_nuxt/Bx1.js',
    'error loading dynamically imported module: https://kaliberbox.de/_nuxt/Bx1.js',
    'Unable to preload CSS for /_nuxt/index.css',
  ]) {
    assert.equal(isChunkLoadError(message), true, message)
  }
})

test('leaves ordinary errors alone', () => {
  assert.equal(
    isChunkLoadError("Cannot read properties of undefined (reading 'toUpperCase')"),
    false,
  )
  assert.equal(isChunkLoadError(''), false)
})
