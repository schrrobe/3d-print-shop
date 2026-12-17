import assert from 'node:assert/strict'
import test from 'node:test'
import { boxColors, boxZones } from '../app/composables/useCalibers.ts'

const main = { slot: 'zone_1_main', defaultColorId: 'olive' }
const print = { slot: 'zone_2_accent', defaultColorId: 'white' }
const text = { slot: 'zone_4_text', defaultColorId: 'black' }
const colors = [
  { id: 'olive', name: 'Oliv Grün', hex: '#636B2F' },
  { id: 'white', name: 'Weiß', hex: '#FFFFFF' },
  { id: 'black', name: 'Schwarz', hex: '#000000' },
]

test('changing the print colour leaves the body unchanged in either API slot order', () => {
  for (const colorSlots of [
    [print, main],
    [main, print],
  ]) {
    const product = { colorSlots }
    const initial = boxColors(product, colors)
    assert.equal(initial.label, '#FFFFFF')
    assert.deepEqual(boxColors(product, colors, { zone_2_accent: 'black' }), {
      box: '#636B2F',
      boxName: 'Oliv Grün',
      label: '#000000',
      labelName: 'Schwarz',
    })
  }
})

test('an explicit text slot takes priority and a body-only box has no print selector', () => {
  assert.equal(boxZones({ colorSlots: [text, main, print] }).label, text)
  assert.equal(boxZones({ colorSlots: [{ slot: 'zone_3_detail' }, main, print] }).label, print)
  assert.equal(boxZones({ colorSlots: [main] }).label, undefined)
})
