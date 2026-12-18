import * as THREE from 'three'
import type { Cartridge } from './cartridges'

// At 1 mm below the top, the inward normals of each pocket point to its centre.
// This also works for staggered rows and for pockets joined by slots.
function pocketCenters(insert: THREE.Mesh, seat: THREE.Vector3) {
  const { index, attributes, boundingBox } = insert.geometry
  const count = insert.userData.pockets
  if (!index || !boundingBox || !Number.isInteger(count) || count < 1) return []

  const y = boundingBox.max.y - 1
  const walls = []
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const start = new THREE.Vector2()
  const end = new THREE.Vector2()
  let radius = Infinity
  for (let i = 0; i < index.count; i += 3) {
    let crossing = false
    for (let j = 0; j < 3; j++) {
      a.fromBufferAttribute(attributes.position!, index.getX(i + j))
      b.fromBufferAttribute(attributes.position!, index.getX(i + ((j + 1) % 3)))
      const fromAbove = a.y > y
      const toAbove = b.y > y
      if (fromAbove === toAbove) continue
      a.lerp(b, (y - a.y) / (b.y - a.y))
      const point = toAbove ? start : end
      point.set(a.x, a.z)
      radius = Math.min(radius, Math.hypot(a.x - seat.x, a.z - seat.z))
      crossing = true
    }
    if (crossing) {
      const normal = new THREE.Vector2(end.y - start.y, start.x - end.x)
      walls.push({ point: start.clone().lerp(end, 0.5), normal })
    }
  }

  // Weight by wall length to account for uneven triangle density.
  const centers: { point: THREE.Vector2; length: number }[] = []
  for (const { point, normal } of walls) {
    const length = normal.length()
    if (length < 0.05 || length > radius) continue
    point.addScaledVector(normal, radius / length)
    const near = centers.find((c) => c.point.distanceToSquared(point) < (radius / 2) ** 2)
    if (near) {
      near.length += length
      near.point.lerp(point, length / near.length)
    } else centers.push({ point, length })
  }

  // Exclude the outer rim and finger cutouts. Keep the original marked seat first.
  const pockets = centers
    .filter((c) => c.length >= 2 * radius)
    .sort((a, b) => b.length - a.length)
    .slice(0, count)
  const anchor = new THREE.Vector2(seat.x, seat.z)
  const first = pockets.findIndex((c) => c.point.distanceTo(anchor) < radius / 2)
  if (pockets.length !== count || first < 0) return []
  pockets.splice(first, 1)
  return [anchor, ...pockets.map((c) => c.point)]
}

// The tip points down. Heights on the profile run from the tip to the case head.
export function createCartridgeMotion(model: THREE.Group, c: Cartridge) {
  const insert = model.getObjectByName('Insert0')
  const seat = insert?.userData.cartridgeSeat
  if (!(insert instanceof THREE.Mesh) || !seat) return

  const round = new THREE.Group()
  round.position.fromArray(seat)
  const centers = pocketCenters(insert, round.position)
  // Wide rims such as .303 British need a little more clearance between neighbours.
  let spacing = Infinity
  for (let i = 0; i < centers.length; i++) {
    for (let j = 0; j < i; j++)
      spacing = Math.min(spacing, centers[i]!.distanceToSquared(centers[j]!))
  }
  round.scale.setScalar(Math.min(0.96, (Math.sqrt(spacing) - 0.05) / (2 * c.rim_r)))
  const h = c.crimpedLength ?? c.oal
  const seated = seat[1] - h * round.scale.y
  const top = insert.geometry.boundingBox?.max.y
  if (top == null || seated < 0 || seated >= top) return

  const surfaces: THREE.Mesh<THREE.LatheGeometry, THREE.MeshStandardMaterial>[] = []
  function surface(profile: THREE.Path, color: number, metalness = 0.32) {
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.31,
      metalness,
      transparent: true,
    })
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile.getPoints(12), 40), material)
    surfaces.push(mesh)
    round.add(mesh)
  }

  const rim = h - c.rim_t
  const groove = rim - c.gr_l
  const shell = c.case === c.oal
  const mouth = shell ? h * 0.8 : h - c.case
  const nose = mouth - c.bear
  const tip = new THREE.Path()
  if (shell) {
    tip
      .lineTo(c.nk_r - 0.4, 0)
      .lineTo(c.nk_r, 0.4)
      .lineTo(c.base_r, mouth)
  } else {
    if (c.mep) {
      tip.lineTo(c.mep, 0).quadraticCurveTo(c.b_r, nose * 0.45, c.b_r, nose)
    } else {
      tip.absellipse(0, nose, c.b_r, nose, -Math.PI / 2, 0, false, 0)
    }
    tip.lineTo(c.b_r, mouth)
  }
  surface(tip, shell ? 0xb83424 : c.rings ? 0x747784 : 0xe28850, shell ? 0 : 0.3)

  const brass = new THREE.Path()
  if (shell) {
    brass.moveTo(c.base_r, mouth)
  } else {
    brass.moveTo(c.b_r, mouth).lineTo(c.nk_r, mouth)
    brass.lineTo(c.nk_r, h - c.nk_y).lineTo(c.sh_r, h - c.sh_y)
  }
  if (c.belt_r && c.belt_y) {
    brass.lineTo(c.base_r, h - c.belt_y).lineTo(c.belt_r, h - c.belt_y)
    brass.lineTo(c.belt_r, groove - 0.4)
  } else {
    brass.lineTo(c.base_r, groove - 0.9)
  }
  brass.lineTo(c.gr_r, groove).lineTo(c.gr_r, rim).lineTo(c.rim_r, rim)
  brass.lineTo(c.rim_r, h - 0.22).lineTo(c.rim_r - 0.22, h)
  // shortcut: mark rimfire explicitly if a future profile breaks the 3.8 mm radius split.
  const primer = c.rim_r < 3.8 ? 0 : c.rim_r * 0.41
  brass.lineTo(primer, h)
  if (primer) {
    brass.lineTo(primer, h - 0.2)
    const cap = new THREE.Path()
    cap
      .moveTo(primer, h - 0.2)
      .lineTo(primer - 0.2, h)
      .lineTo(0, h)
    surface(cap, 0xdad7ca)
  }
  surface(brass, 0xf3bd59)

  round.visible = false
  const batches: THREE.Group[] = []
  const materials = surfaces.map(({ material }) => material.clone())
  let capacity = 1
  // Both halves of a split box share an insert mesh but move independently.
  for (const tray of insert.parent?.children ?? []) {
    if (
      !(tray instanceof THREE.Mesh) ||
      tray.geometry !== insert.geometry ||
      !/^Insert\d+$/.test(tray.name)
    )
      continue
    const places = tray === insert ? centers.slice(1) : centers
    if (!places.length) continue
    capacity += places.length
    const group = new THREE.Group()
    group.visible = false
    const matrix = new THREE.Matrix4().scale(round.scale)
    surfaces.forEach(({ geometry }, i) => {
      const mesh = new THREE.InstancedMesh(geometry, materials[i], places.length)
      places.forEach(({ x, y }, j) => mesh.setMatrixAt(j, matrix.setPosition(x, 0, y)))
      group.add(mesh)
    })
    batches.push(group)
    tray.add(group)
  }
  insert.add(round)
  // The shorter approach keeps the outer cartridges in frame on the mini box.
  const height = (value: number) =>
    THREE.MathUtils.lerp(top + 6, seated, THREE.MathUtils.smoothstep(value, 0.15, 1))
  function move(progress: number) {
    round.visible = progress > 0
    round.position.y = height(progress)
    for (const { material } of surfaces)
      material.opacity = THREE.MathUtils.smoothstep(progress, 0, 0.15)
    for (const group of batches) {
      group.visible = progress > 1
      group.position.y = height(progress - 1)
    }
    for (const material of materials)
      material.opacity = THREE.MathUtils.smoothstep(progress, 1, 1.15)
  }
  move.capacity = capacity
  return move
}
