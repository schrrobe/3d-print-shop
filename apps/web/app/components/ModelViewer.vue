<script setup lang="ts">
import { extractZoneSlot } from '@print-shop/utils'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createCartridgeMotion } from '~/utils/boxCartridge'
import { createBoxMotion, type BoxView } from '~/utils/boxMotion'
import type { BoxPreview } from '~/utils/boxPreview'
import { cartridgeFor } from '~/utils/cartridges'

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
const motion = shallowRef<ReturnType<typeof createBoxMotion>>()
const boxView = ref<BoxView>('closed')
const insertLabel = computed(() => {
  if (boxView.value === 'parts') return t('products.viewer.showInsert')
  return t(boxView.value === 'insert' ? 'products.viewer.slideIn' : 'products.viewer.slideOut')
})
const cartridge = shallowRef<ReturnType<typeof createCartridgeMotion>>()
const load = ref<0 | 1 | 2>(0)
const canFill = computed(() => load.value === 1 && (cartridge.value?.capacity ?? 1) > 1)
const cartridgeLabel = computed(() => {
  if (!load.value) return t('products.viewer.insertCartridge')
  if (canFill.value)
    return t('products.viewer.fillCartridges', { count: cartridge.value?.capacity })
  return t(load.value === 2 ? 'products.viewer.emptyCartridges' : 'products.viewer.removeCartridge')
})
const moving = ref<'box' | 'cartridge'>()
let insertion = 0
let time = 0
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

function showBox(target: BoxView, to = target === 'closed' ? 0 : load.value) {
  const animation = motion.value
  if (!animation) return
  cancelAnimationFrame(frame)
  boxView.value = target
  load.value = to
  const end = animation.times[target]
  const start = time
  const from = insertion
  const cartridgeDuration = Math.min(1, Math.abs(to - from)) * 1.2
  const boxDuration = Math.abs(end - start)
  const duration = cartridgeDuration + boxDuration
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const since = performance.now()

  // Finish or reverse the cartridge travel before the lid or insert moves.
  const tick = (now: number) => {
    const elapsed = reduced ? duration : Math.max(0, (now - since) / 1000)
    if (cartridgeDuration) {
      insertion = THREE.MathUtils.lerp(from, to, Math.min(1, elapsed / cartridgeDuration))
      cartridge.value?.(insertion)
    }
    if (boxDuration && elapsed >= cartridgeDuration) {
      const progress = elapsed >= duration ? 1 : (elapsed - cartridgeDuration) / boxDuration
      time = THREE.MathUtils.lerp(start, end, progress)
      animation.seek(time)
    }
    render()
    if (elapsed < duration) frame = requestAnimationFrame(tick)
    else moving.value = undefined
  }
  moving.value = boxDuration ? 'box' : 'cartridge'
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
  motion.value?.stop()
  motion.value = undefined
  cartridge.value = undefined
  observer?.disconnect()
  controls?.dispose()
  texture?.dispose()
  scene.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return
    if (mesh instanceof THREE.InstancedMesh) mesh.dispose()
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
  moving.value = undefined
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
    const clip = props.box && THREE.AnimationClip.findByName(animations, 'Open')
    if (clip) {
      motion.value = createBoxMotion(model, clip, bounds)
      const caliber = props.box?.caliberSlug && cartridgeFor(props.box.caliberSlug)
      if (caliber) cartridge.value = createCartridgeMotion(model, caliber)
    }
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
  <div v-show="ready" data-testid="model-viewer" :aria-busy="!!moving">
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
    <div class="@container mt-3 border-t border-rule pt-3 text-sm text-ink-2">
      <div
        v-if="motion"
        class="mb-2 grid grid-cols-1 gap-2 wrap-anywhere hyphens-auto @min-[18rem]:grid-cols-2 @min-[30rem]:grid-cols-3"
      >
        <button
          type="button"
          class="kb-btn kb-btn-line col-span-full px-2 py-2 @min-[30rem]:col-span-1"
          @click="showBox(boxView === 'closed' ? 'open' : 'closed')"
        >
          <ShopIcon name="chevron-down" :class="{ 'rotate-180': boxView === 'closed' }" />
          {{ t(boxView === 'closed' ? 'products.viewer.open' : 'products.viewer.close') }}
        </button>
        <button
          v-if="motion.hasInsert"
          type="button"
          class="kb-btn p-2"
          :class="boxView === 'insert' ? 'kb-btn-ink' : 'kb-btn-line'"
          @click="showBox(boxView === 'insert' ? 'open' : 'insert')"
        >
          <ShopIcon :name="boxView === 'insert' ? 'arrow-left' : 'arrow-right'" />
          {{ insertLabel }}
        </button>
        <button
          v-if="motion.hasParts"
          type="button"
          class="kb-btn p-2"
          :class="boxView === 'parts' ? 'kb-btn-ink' : 'kb-btn-line'"
          @click="showBox(boxView === 'parts' ? 'open' : 'parts')"
        >
          <ShopIcon name="layers" />
          {{ t(boxView === 'parts' ? 'products.viewer.assemble' : 'products.viewer.disassemble') }}
        </button>
        <button
          v-if="cartridge && boxView !== 'closed'"
          type="button"
          class="kb-btn col-span-full p-2 disabled:opacity-50"
          :class="load ? 'kb-btn-ink' : 'kb-btn-line'"
          :disabled="moving === 'box'"
          @click="showBox(boxView, !load ? 1 : canFill ? 2 : 0)"
        >
          <ShopIcon name="arrow-right" :class="load && !canFill ? '-rotate-90' : 'rotate-90'" />
          {{ cartridgeLabel }}
        </button>
      </div>
      <div class="flex items-center justify-between gap-3">
        <span :id="hintId">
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
  </div>
</template>

<style scoped>
canvas {
  filter: drop-shadow(0 14px 12px rgb(0 0 0 / 18%)) drop-shadow(0 4px 3px rgb(0 0 0 / 12%));
}
</style>
