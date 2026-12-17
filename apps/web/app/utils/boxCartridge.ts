import * as THREE from 'three'
import type { Cartridge } from './cartridges'

// The tip points down. Heights on the profile run from the tip to the case head.
export function createCartridgeMotion(model: THREE.Group, c: Cartridge) {
  const insert = model.getObjectByName('Insert0')
  const seat = insert?.userData.cartridgeSeat
  if (!(insert instanceof THREE.Mesh) || !seat) return

  const round = new THREE.Group()
  // The simplified inserts have slightly narrower openings than the print meshes.
  round.scale.setScalar(0.96)
  const seated = seat[1] - c.oal * round.scale.y
  const top = insert.geometry.boundingBox?.max.y
  if (top == null || seated < 0 || seated >= top) return

  const materials: THREE.MeshStandardMaterial[] = []
  function surface(profile: THREE.Path, color: number, metalness = 0.32) {
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.31,
      metalness,
      transparent: true,
    })
    materials.push(material)
    round.add(new THREE.Mesh(new THREE.LatheGeometry(profile.getPoints(12), 40), material))
  }

  const h = c.oal
  const rim = h - c.rim_t
  const groove = rim - c.gr_l
  const shell = c.case === h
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

  round.position.fromArray(seat)
  round.visible = false
  insert.add(round)
  return (progress: number) => {
    round.visible = progress > 0
    const travel = THREE.MathUtils.smoothstep(progress, 0.15, 1)
    round.position.y = THREE.MathUtils.lerp(top + 12, seated, travel)
    for (const material of materials)
      material.opacity = THREE.MathUtils.smoothstep(progress, 0, 0.15)
  }
}
