import assert from 'node:assert/strict'
import test from 'node:test'
import { CARTRIDGES, cartridgeFor, cartridgePath } from '../app/utils/cartridges.ts'

test('catalogue and seed slugs resolve to the same lid drawing', () => {
  for (const [slug, profile] of [
    ['9mm', '9mm-luger'],
    ['22lr', '22-lr'],
    ['223', '223-rem'],
    ['308', '308-win'],
    ['7-62x39', '762x39'],
  ]) {
    assert.ok(cartridgeFor(slug), slug)
    assert.equal(cartridgeFor(slug), cartridgeFor(profile), slug)
  }
  assert.ok(cartridgeFor('6mm-br'))
  assert.equal(cartridgeFor('constructor'), undefined)
})

test('all profiles draw finite contours, including round noses and flat shotshells', () => {
  for (const [slug, profile] of Object.entries(CARTRIDGES)) {
    const path = cartridgePath(profile)
    assert.doesNotMatch(path, /NaN|Infinity|undefined/, slug)
    assert.equal(path.includes('A'), profile.oal > profile.case, slug)
  }
  assert.match(cartridgePath(cartridgeFor('12-gauge')), /V/)
  assert.notEqual(cartridgePath(cartridgeFor('6mm-br')), cartridgePath(cartridgeFor('6mm-arc')))
})
