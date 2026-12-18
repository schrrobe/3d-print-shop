import * as THREE from 'three'

export type BoxView = 'closed' | 'open' | 'insert' | 'parts'

export function createBoxMotion(model: THREE.Group, clip: THREE.AnimationClip, bounds: THREE.Box3) {
  const action = new THREE.AnimationMixer(model).clipAction(clip).play()
  action.paused = true
  const times = {
    closed: 0,
    open: clip.duration,
    insert: clip.duration + 0.8,
    parts: clip.duration + 1.45,
  }
  const size = bounds.getSize(new THREE.Vector3())
  const home = bounds.getCenter(new THREE.Vector3())
  const lid = model.getObjectByName('Lid')
  const hinge = lid?.position.clone()
  const inserts = (lid?.parent?.children ?? [])
    .filter((part) => /^Insert\d+$/.test(part.name))
    .map((part) => ({
      part,
      position: part.position.clone(),
      // Lift the underside above the closed box before sliding past the rim.
      clearance: bounds.max.y - new THREE.Box3().setFromObject(part).min.y,
    }))
  const latches = (lid?.children ?? [])
    .filter((part) => /^Latch\d+$/.test(part.name))
    .map((part) => ({ part, position: part.position.clone() }))
  const gap = size.z * 0.16
  const lifted = times.open + 0.26

  function pose(time: number) {
    action.time = Math.min(time, times.open)
    action.getMixer().update(0)
    const lift = THREE.MathUtils.smoothstep(time, times.open, lifted)
    const slide = THREE.MathUtils.smoothstep(time, lifted, times.insert)
    const spread = THREE.MathUtils.smoothstep(time, times.insert, times.parts)
    for (const { part, position, clearance } of inserts) {
      // Skip the enclosed tray to prevent brass speckles on the fully closed lid.
      part.visible = time > times.closed
      part.position.copy(position)
      part.position.y += clearance * lift
      part.position.x += (size.x + gap) * slide
      if (position.x > 0) part.position.x += gap * spread
    }
    if (lid && hinge) {
      lid.position.copy(hinge)
      lid.position.y += gap * spread
      lid.position.z -= gap * spread
    }
    // Latches move along the open lid's local axes.
    for (const { part, position } of latches) {
      part.position.copy(position)
      part.position.z += 1.5 * gap * spread
      part.position.x += Math.sign(position.x) * gap * 0.5 * spread
    }
    return { slide, spread }
  }

  // Measure each layout once, before the viewer centres and scales the model.
  function framing(time: number) {
    pose(time)
    const box = new THREE.Box3().setFromObject(model)
    return {
      center: box.getCenter(new THREE.Vector3()),
      diagonal: box.getSize(new THREE.Vector3()).length(),
    }
  }
  const insert = framing(times.insert)
  const parts = framing(times.parts)
  pose(0)

  return {
    times,
    hasInsert: inserts.length > 0,
    hasParts: inserts.length > 0 && latches.length > 0,
    stop: () => action.stop(),
    seek(time: number) {
      const { slide, spread } = pose(time)
      const sliding = THREE.MathUtils.lerp(size.length(), insert.diagonal, slide)
      const scale = size.length() / THREE.MathUtils.lerp(sliding, parts.diagonal, spread)
      model.scale.setScalar(scale)
      model.position
        .copy(home)
        .lerp(insert.center, slide)
        .lerp(parts.center, spread)
        .multiplyScalar(-scale)
    },
  }
}
