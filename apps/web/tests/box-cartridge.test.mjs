import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { Box3, Group, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createCartridgeMotion } from '../app/utils/boxCartridge.ts'
import { createBoxMotion } from '../app/utils/boxMotion.ts'
import { cartridgeFor } from '../app/utils/cartridges.ts'

// Node can load the real scene and animation without decoding the surface texture.
const loader = new GLTFLoader().register(() => ({
  name: 'noImages',
  loadTexture: async () => null,
}))

test('models without a marked insert keep their original controls', () => {
  assert.equal(createCartridgeMotion(new Group(), cartridgeFor('9mm')), undefined)
})

for (const [model, caliber] of [
  ['single-low', '9mm'],
  ['double-high', '308'],
  ['double-t1-300', '22lr'],
  ['double-t4-30', '12-gauge'],
]) {
  test(`${caliber} travels into a pocket and stays with the insert`, async () => {
    const bytes = await readFile(new URL(`../public/models/boxes/${model}.glb`, import.meta.url))
    const { scene, animations } = await loader.parseAsync(bytes.buffer, '')
    const box = createBoxMotion(scene, animations[0], new Box3().setFromObject(scene))
    const insert = scene.getObjectByName('Insert0')
    const move = createCartridgeMotion(scene, cartridgeFor(caliber))
    const round = insert.children.at(-1)
    assert.equal(round.visible, false)
    for (const view of ['open', 'insert', 'parts']) {
      box.seek(box.times[view])
      scene.updateMatrixWorld()
      const top = insert.geometry.boundingBox.clone().applyMatrix4(insert.matrixWorld).max.y
      move(0.15)
      assert.ok(new Box3().setFromObject(round).min.y > top)
      move(1)
      const seated = new Box3().setFromObject(round)
      const head = new Vector3()
        .fromArray(insert.userData.cartridgeSeat)
        .applyMatrix4(insert.matrixWorld)
      assert.ok(seated.min.y < top && top < seated.max.y)
      const actual = seated.getCenter(new Vector3()).setY(seated.max.y)
      assert.ok(actual.distanceTo(head) < 0.0001)
      move(0)
      assert.equal(round.visible, false)
    }
    box.stop()
  })
}
