import type { BoxSize } from './boxProfile'

export interface BoxPreview {
  size: BoxSize
  capacity?: number | string | null
  boxHex: string
  labelHex: string
  caliberLabel: string
  caliberSlug?: string
  rifle?: boolean
  name?: string
}

const ICON_PISTOL = 'M2 30C2 12 7 2 12 2S22 12 22 30ZM2 30H22V66H2ZM0 66H24V71H0Z'
const ICON_RIFLE = 'M8 24L12 2L16 24ZM8 24V32L3 40V66H21V40L16 32V24M1 66H23V71H1Z'

export function boxIcon({ caliberSlug, rifle }: BoxPreview) {
  const cartridge = caliberSlug && cartridgeFor(caliberSlug)
  return cartridge
    ? { d: cartridgePath(cartridge), h: cartridge.oal, cx: 0, slug: caliberSlug }
    : { d: rifle ? ICON_RIFLE : ICON_PISTOL, h: 72, cx: 12, slug: 'generic' }
}

/** Shared UV layout. The lid is centred at (512,512), both latches at (512,1152). */
export function paintBox(ctx: CanvasRenderingContext2D, box: BoxPreview) {
  const mini = box.size === 'mini'
  const wide = box.size === 'double'
  const width = wide ? 710 : 370
  ctx.fillStyle = box.boxHex
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.fillStyle = ctx.strokeStyle = box.labelHex
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  function print(text: string, y: number, fontSize: number, maxWidth: number) {
    ctx.font = `760 ${fontSize}px Archivo, sans-serif`
    ctx.fillText(text, 512, y, maxWidth)
  }

  const icon = boxIcon(box)
  const height = mini ? 185 : Math.max(300, Math.min(430, icon.h * 6.5))
  const center = 500 - (box.name ? 0 : mini ? 34 : 65)
  const top = center - height / 2
  if (box.name) print(box.name, top - (mini ? 60 : 85), mini ? 42 : 62, width)
  print(box.caliberLabel, top + height + (mini ? 70 : 100), mini ? 55 : wide ? 100 : 75, width)
  print(box.caliberLabel, 1164, 49, 176)

  const scale = height / icon.h
  ctx.save()
  ctx.translate(512 - icon.cx * scale, top)
  ctx.scale(scale, scale)
  ctx.lineWidth = (mini ? 5 : 7) / scale
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(icon.d))
  ctx.restore()
}
