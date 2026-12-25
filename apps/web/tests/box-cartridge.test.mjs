import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { Box3, Group, Matrix4, Mesh, Raycaster, Vector3 } from 'three'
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

for (const [model, caliber, capacity] of [
  ['single-low', '9mm', 50],
  ['double-high', '308', 100],
  ['double-t1-300', '22lr', 300],
  ['double-t4-30', '12-gauge', 30],
  ['single-303', '303-british', 50],
  ['double-416-rigby', '416-rigby', 72],
  ['single-85x63', '8-5x63', 50],
  ['single-7x64', '7x64', 50],
  ['single-mid-small', '222-rem', 50],
  ['single-103x68-mag', '10-3x68-mag', 50],
  ['single-17hmr', '17hmr', 120],
  ['single-300blk', '300-blackout', 50],
  ['single-t4-28', '28-gauge', 28],
  ['double-t4-72', '410', 72],
]) {
  test(`${caliber} fills all ${capacity} pockets and stays with the insert`, async () => {
    const bytes = await readFile(new URL(`../public/models/boxes/${model}.glb`, import.meta.url))
    const { scene, animations } = await loader.parseAsync(bytes.buffer, '')
    const box = createBoxMotion(scene, animations[0], new Box3().setFromObject(scene))
    const insert = scene.getObjectByName('Insert0')
    const profile = cartridgeFor(caliber)
    const move = createCartridgeMotion(scene, profile)
    assert.equal(move.capacity, capacity)
    const trays = insert.parent.children.filter((part) => /^Insert\d+$/.test(part.name))
    const batches = trays.map((tray) =>
      tray.children.find((group) => group.children[0]?.isInstancedMesh),
    )
    const round = insert.children.at(-1)
    const diameter = 2 * profile.rim_r * round.scale.x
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
      assert.ok(batches.every((group) => !group.visible))
      move(1.15)
      assert.ok(
        batches.every(
          (group) => group.visible && group.position.y > insert.geometry.boundingBox.max.y,
        ),
      )
      move(2)
      assert.ok(new Box3().setFromObject(round).equals(seated))
      for (const group of batches) {
        assert.equal(group.position.y, round.position.y)
        const mesh = group.children[0]
        const positions = group.parent === insert ? [round.position] : []
        for (let i = 0; i < mesh.count; i++) {
          const matrix = new Matrix4()
          mesh.getMatrixAt(i, matrix)
          const position = new Vector3().setFromMatrixPosition(matrix).add(group.position)
          assert.ok(positions.every((p) => p.distanceTo(position) >= diameter))
          if (model === 'double-t1-300') {
            // The central strip is reserved for the two finger cutouts.
            assert.ok(Math.abs(position.x) > 8 || Math.abs(position.z) > 30)
          }
          positions.push(position)
        }
        assert.equal(positions.length, capacity / trays.length)
        if (model === 'single-103x68-mag' && view === 'open') {
          // At the shoulder radius each pocket must narrow before the neck.
          const tray = new Mesh(insert.geometry, insert.material)
          const ray = new Raycaster()
          ray.ray.direction.set(0, -1, 0)
          for (const point of positions) {
            ray.ray.origin.copy(point)
            ray.ray.origin.x += profile.sh_r * round.scale.x
            ray.ray.origin.y += profile.oal * round.scale.y
            const [hit] = ray.intersectObject(tray, false)
            assert.ok(hit && hit.distance / round.scale.y > profile.sh_y)
            assert.ok(hit.distance / round.scale.y < profile.nk_y)
          }
        }
      }
      box.seek(box.times.closed)
      scene.updateMatrixWorld()
      assert.ok(trays.every((tray) => !tray.visible))
      assert.ok(round.visible && batches.every((group) => group.visible))
      const lid = scene.getObjectByName('Lid')
      assert.ok(lid instanceof Mesh)
      const origin = round.getWorldPosition(new Vector3())
      const [ceiling] = new Raycaster(origin, new Vector3(0, 1, 0)).intersectObject(lid, false)
      assert.ok(ceiling && ceiling.point.y > new Box3().setFromObject(round).max.y)
      box.seek(box.times[view])
      scene.updateMatrixWorld()
      assert.ok(trays.every((tray) => tray.visible))
      assert.ok(new Box3().setFromObject(round).equals(seated))
      assert.ok(round.visible && batches.every((group) => group.visible))
      move(0)
      assert.equal(round.visible, false)
      assert.ok(batches.every((group) => !group.visible))
    }
    box.stop()
  })
}
