<script setup lang="ts">
import { extractZoneSlot } from '@print-shop/utils'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { BoxPreview } from '~/utils/boxPreview'

const props = defineProps<{
  src: string
  description: string
  box?: BoxPreview
  colorHexByZone?: Record<string, string>
}>()
const emit = defineEmits<{ ready: [visible: boolean] }>()
const { t } = useI18n()
const canvas = ref<HTMLCanvasElement>()
const ready = ref(false)
const opening = shallowRef<THREE.AnimationAction>()
const isOpen = ref(false)
const moving = ref(false)
let frame = 0
const hintId = useId()
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
let renderer: THREE.WebGLRenderer | undefined
let controls: OrbitControls | undefined
let observer: ResizeObserver | undefined
let texture: THREE.CanvasTexture | undefined
let paint: CanvasRenderingContext2D | null = null

function render() {
  renderer?.render(scene, camera)
}

function toggleBox() {
  const action = opening.value
  if (!action) return
  cancelAnimationFrame(frame)
  isOpen.value = !isOpen.value
  const end = isOpen.value ? action.getClip().duration : 0
  const start = action.time
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 0
    : Math.abs(end - start) * 1000
  const since = performance.now()

  // Sample the same clip in either direction, including when reversed mid-motion.
  const tick = (now: number) => {
    const progress = duration ? THREE.MathUtils.clamp((now - since) / duration, 0, 1) : 1
    action.time = THREE.MathUtils.lerp(start, end, progress)
    action.getMixer().update(0)
    render()
    if (progress < 1) frame = requestAnimationFrame(tick)
    else moving.value = false
  }
  moving.value = true
  tick(since)
}

function updateColors() {
  if (props.box && paint && texture) {
    paintBox(paint, props.box)
    texture.needsUpdate = true
  } else if (props.colorHexByZone) {
    // Admin-uploaded models use named colour zones instead of the box print layout.
    scene.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return
      for (const material of [mesh.material].flat()) {
        const slot = extractZoneSlot(mesh.name) ?? extractZoneSlot(material.name)
        const hex = slot && props.colorHexByZone?.[slot]
        if (hex) material.color?.set(hex)
      }
    })
  }
  render()
}

watch([() => props.box, () => props.colorHexByZone], updateColors, { deep: true })

function navigate(event: KeyboardEvent) {
  if (!controls || event.ctrlKey || event.metaKey || event.altKey) return
  const view = new THREE.Spherical().setFromVector3(camera.position)
  switch (event.key) {
    case 'ArrowLeft':
      view.theta -= Math.PI / 12
      break
    case 'ArrowRight':
      view.theta += Math.PI / 12
      break
    case 'ArrowUp':
      view.phi -= Math.PI / 12
      break
    case 'ArrowDown':
      view.phi += Math.PI / 12
      break
    case '+':
    case '=':
      view.radius /= 1.15
      break
    case '-':
      view.radius *= 1.15
      break
    default:
      return
  }
  event.preventDefault()
  view.phi = THREE.MathUtils.clamp(view.phi, 0.01, Math.PI - 0.01)
  camera.position.setFromSpherical(view)
  controls.update()
}

function dispose() {
  cancelAnimationFrame(frame)
  opening.value?.stop()
  opening.value = undefined
  observer?.disconnect()
  controls?.dispose()
  texture?.dispose()
  scene.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return
    mesh.geometry.dispose()
    for (const material of [mesh.material].flat()) {
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture && value !== texture) value.dispose()
      }
      material.dispose()
    }
  })
  scene.clear()
  renderer?.dispose()
  renderer = undefined
}

function fallback() {
  ready.value = false
  moving.value = false
  emit('ready', false)
  dispose()
}

onBeforeUnmount(dispose)
onMounted(async () => {
  const el = canvas.value
  if (!el) return
  try {
    const { scene: model, animations } = await new GLTFLoader().loadAsync(props.src)
    scene.add(model)
    if (!canvas.value) return dispose()
    const bounds = new THREE.Box3().setFromObject(model)
    const size = bounds.getSize(new THREE.Vector3()).length()
    if (!size) return fallback()
    model.position.sub(bounds.getCenter(new THREE.Vector3()))
    scene.scale.setScalar(3 / size)

    renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    if (props.box) {
      const print = document.createElement('canvas')
      print.width = 1024
      print.height = 1280
      paint = print.getContext('2d')
      if (!paint) return fallback()
      texture = new THREE.CanvasTexture(print)
      texture.colorSpace = THREE.SRGBColorSpace
      texture.flipY = false
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      model.traverse((mesh) => {
        if (mesh instanceof THREE.Mesh && mesh.material.name === 'Printed') {
          mesh.material.map = texture
        }
      })
      const clip = THREE.AnimationClip.findByName(animations, 'Open')
      if (clip) {
        opening.value = new THREE.AnimationMixer(model).clipAction(clip).play()
        opening.value.paused = true
      }
      void document.fonts.ready.then(() => {
        if (renderer) updateColors()
      })
    } else {
      // Different colour zones can share a material in an uploaded GLB.
      model.traverse((mesh) => {
        if (!(mesh instanceof THREE.Mesh) || !extractZoneSlot(mesh.name)) return
        mesh.material = Array.isArray(mesh.material)
          ? mesh.material.map((material: THREE.Material) => material.clone())
          : mesh.material.clone()
      })
    }

    scene.add(new THREE.HemisphereLight(0xfffefa, 0xe9ebff, 1.55))
    const key = new THREE.DirectionalLight(0xffffff, 1.75)
    key.position.set(-4, 6, 3)
    const rim = new THREE.DirectionalLight(0xffffff, 1.05)
    rim.position.set(3, 2, -4)
    scene.add(key, rim)

    camera.position.set(-0.54, 1.22, 1).setLength(5.5)
    controls = new OrbitControls(camera, el)
    controls.enablePan = false
    controls.minDistance = 2.8
    controls.maxDistance = 8
    controls.addEventListener('change', render)
    observer = new ResizeObserver(() => {
      if (!el.clientWidth) return
      renderer?.setSize(el.clientWidth, el.clientWidth, false)
      render()
    })
    observer.observe(el)
    updateColors()
    ready.value = true
    emit('ready', true)
  } catch {
    // Missing models and browsers without WebGL retain the live SVG.
    fallback()
  }
})
</script>

<template>
  <div v-show="ready" data-testid="model-viewer" :aria-busy="moving">
    <canvas
      ref="canvas"
      class="block aspect-square w-full cursor-grab active:cursor-grabbing"
      tabindex="0"
      role="img"
      :aria-label="description"
      :aria-describedby="hintId"
      @keydown="navigate"
      @keydown.home.prevent="controls?.reset()"
      @webglcontextlost.prevent="fallback"
    />
    <div
      class="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 text-sm text-ink-2"
    >
      <button v-if="opening" type="button" class="kb-btn kb-btn-line" @click="toggleBox">
        <ShopIcon name="chevron-down" :class="{ 'rotate-180': !isOpen }" />
        {{ t(isOpen ? 'products.viewer.close' : 'products.viewer.open') }}
      </button>
      <span :id="hintId" class="order-last basis-full sm:order-none sm:flex-1">
        {{ t('products.viewer.hint') }}
      </span>
      <button
        type="button"
        class="kb-btn kb-btn-icon hover:text-ink"
        :aria-label="t('products.viewer.reset')"
        :title="t('products.viewer.reset')"
        @click="controls?.reset()"
      >
        <ShopIcon name="reset" />
      </button>
    </div>
  </div>
</template>

<style scoped>
canvas {
  filter: drop-shadow(0 14px 12px rgb(0 0 0 / 18%)) drop-shadow(0 4px 3px rgb(0 0 0 / 12%));
}
</style>
