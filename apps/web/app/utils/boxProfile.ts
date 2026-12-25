import type { ApiProduct } from '~/composables/useShop'

export type BoxSize = 'mini' | 'single' | 'double'
type Profile = [model: `${BoxSize}-${string}`, capacity: number | string, approximate?: boolean]

// Product slugs match the catalogue. The same count can use different shells and inserts.
// Multi-capacity products show the first advertised insert. No order data is changed.
const profiles: Record<string, Profile> = {
  'patronenbox-10-3x68-mag-50-rounds': ['single-103x68-mag', 50],
  'patronenbox-10mm-50-rounds': ['single-10mm', 50],
  'patronenbox-12-gauge-30-shells': ['double-t4-30', 30],
  'patronenbox-16-gauge-30-shells': ['double-t4-30', 30],
  'patronenbox-17-hornet-105-rounds': ['single-t2-105', 105],
  'patronenbox-17hmr-120-rounds': ['single-17hmr', 120],
  'patronenbox-20-gauge-30-shells': ['double-t4-30', 30],
  'patronenbox-22-250-50-rounds': ['single-22-250', 50],
  'patronenbox-22-arc-50-rounds': ['single-22-arc', 50],
  'patronenbox-22-creedmoor-100-rounds': ['double-creedmoor', 100],
  'patronenbox-22-creedmoor-50-rounds': ['single-creedmoor', 50],
  'patronenbox-22-hornet-100-rounds': ['double-t2-100-slim', 100, true],
  'patronenbox-22-hornet-50-rounds': ['single-t2-50-slim', 50, true],
  'patronenbox-222-rem-50-rounds': ['single-mid-small', 50],
  'patronenbox-223-rem-100-rounds': ['double-mid-small', 100],
  'patronenbox-223-rem-50-60-rounds': ['single-mid-small', '50/60'],
  'patronenbox-22lr-120-112-105-rounds': ['single-t1-120', '120/112/105'],
  'patronenbox-22lr-300-rounds': ['double-t1-300', 300],
  'patronenbox-22wmr-22mag-120-rounds': ['single-t2-120', 120],
  'patronenbox-243-win-100-rounds': ['double-243', 100],
  'patronenbox-243-win-50-rounds': ['single-243', 50],
  'patronenbox-25-06-50-rounds': ['single-25-06', 50],
  'patronenbox-270-win-50-rounds': ['single-270', 50],
  'patronenbox-28-gauge-28-shells': ['single-t4-28', 28],
  'patronenbox-280-ackley-improved-50-rounds': ['single-280', 50],
  'patronenbox-30-06-springfield-100-rounds': ['double-t7-100', 100],
  'patronenbox-30-06-springfield-50-rounds': ['single-t7-50', 50],
  'patronenbox-30-30-win-50-rounds': ['single-30-30', 50],
  'patronenbox-30-carbine-50-rounds': ['single-mid-small', 50, true],
  'patronenbox-300-blackout-50-rounds': ['single-300blk', 50],
  'patronenbox-300-prc-36-rounds': ['single-t7-36', 36],
  'patronenbox-300-rum-36-rounds': ['single-rum', 36],
  'patronenbox-300-weatherby-50-rounds': ['single-weatherby-50', 50],
  'patronenbox-300-win-mag-40-rounds': ['single-t7-40', 40],
  'patronenbox-300-win-mag-80-rounds': ['double-t7-80', 80],
  'patronenbox-303-british-50-rounds': ['single-303', 50],
  'patronenbox-308-100-rounds': ['double-high', 100],
  'patronenbox-308-50-rounds': ['single-high', 50],
  'patronenbox-30r-blaser-40-rounds': ['single-30r-40', 40, true],
  'patronenbox-338-arc-50-rounds': ['single-338-arc', 50],
  'patronenbox-338-lapua-32-rounds': ['single-lapua-32', 32],
  'patronenbox-338-win-mag-40-rounds': ['single-338-win', 40],
  'patronenbox-357-mag-100-rounds': ['double-t2-100', 100],
  'patronenbox-357-magnum-50-rounds': ['single-t2-50', 50],
  'patronenbox-357-sig-50-rounds': ['single-357-sig', 50],
  'patronenbox-38-special-100-rounds': ['double-38-special', 100],
  'patronenbox-38-special-50-rounds': ['single-38-special', 50],
  'patronenbox-38-super-50-rounds': ['single-38-super', 50],
  'patronenbox-380-150-rounds': ['double-t1-150', 150],
  'patronenbox-380-50-round': ['single-380', 50],
  'patronenbox-40-caliber-50-rounds': ['single-40-sw', 50],
  'patronenbox-410-gauge-72-shells': ['double-t4-72', 72],
  'patronenbox-416-rigby-72-rounds': ['double-416-rigby', 72],
  'patronenbox-44-mag-50-rounds': ['single-44', 50],
  'patronenbox-45-70-36-rounds': ['single-t5-36', 36],
  'patronenbox-45-70-72-rounds': ['double-t5-72', 72],
  'patronenbox-45-acp-50-rounds': ['single-45-acp', 50],
  'patronenbox-45-colt-50-rounds': ['single-45-colt', 50],
  'patronenbox-450-bushmaster-40-rounds': ['single-t4-40', 40],
  'patronenbox-454-casull-50-rounds': ['single-t3-50', 50],
  'patronenbox-5-56x45-100-rounds': ['double-mid-small', 100],
  'patronenbox-5-56x45-50-60-rounds': ['single-mid-small', '50/60'],
  'patronenbox-5-7x28-100-rounds': ['double-t2-100-slim', 100],
  'patronenbox-5-7x28-50-rounds': ['single-t2-50-slim', 50],
  'patronenbox-6-5-creedmoor-100-rounds': ['double-creedmoor', 100],
  'patronenbox-6-5-creedmoor-50-rounds': ['single-creedmoor', 50],
  'patronenbox-6-5-grendel-100-rounds': ['double-grendel', 100],
  'patronenbox-6-5-grendel-50-rounds': ['single-grendel', 50],
  'patronenbox-6-5-prc-36-rounds': ['single-t6-36', 36],
  'patronenbox-6-5x55-se-50-rounds': ['single-65x55', 50],
  'patronenbox-6mm-arc-50-rounds': ['single-6mm-arc', 50],
  'patronenbox-6mm-br-50-rounds': ['single-22-250', 50, true],
  'patronenbox-6mm-creedmoor-100-rounds': ['double-creedmoor', 100],
  'patronenbox-6mm-creedmoor-50-rounds': ['single-creedmoor', 50],
  'patronenbox-7-5-fk-50-rounds': ['single-10mm', 50, true],
  'patronenbox-7-5x55-swiss-50-rounds': ['single-t6-50', 50],
  'patronenbox-7-62x39-100-rounds': ['double-mid', 100],
  'patronenbox-7-62x39-50-rounds': ['single-mid', 50],
  'patronenbox-7-62x51-100-rounds': ['double-high', 100],
  'patronenbox-7-62x51-50-rounds': ['single-high', 50],
  'patronenbox-7-62x54r-36-rounds': ['single-762x54r', 36],
  'patronenbox-7x64-50-rounds': ['single-7x64', 50],
  'patronenbox-7mm-08-rem-50-rounds': ['single-7mm-08', 50],
  'patronenbox-7mm-prc-36-rounds': ['single-7mm-prc', 36],
  'patronenbox-7mm-rem-mag-40-rounds': ['single-t6-40', 40],
  'patronenbox-7mm-rum-36-rounds': ['single-rum', 36],
  'patronenbox-8-5x55-blaser-50-rounds': ['single-blaser-50', 50],
  'patronenbox-8-5x63-50-rounds': ['single-85x63', 50],
  'patronenbox-8-6-blackout-50-rounds': ['single-86blk', 50],
  'patronenbox-8x57-is-50-rounds': ['single-8x57', 50],
  'patronenbox-9-3x62-mauser-100-rounds': ['double-mauser-100', 100],
  'patronenbox-9-3x62-mauser-50-rounds': ['single-93x62', 50],
  'patronenbox-9mm-100-rounds': ['double-low', 100],
  'patronenbox-9mm-50-rounds': ['single-low', 50],
}

export function boxProfile({
  slug,
  capacity,
  calibers,
}: Pick<ApiProduct, 'slug' | 'capacity' | 'calibers'>) {
  const match = Object.hasOwn(profiles, slug) ? profiles[slug] : undefined
  // Multi-insert boxes ('50/60') match any of their listed counts.
  if (match && (capacity == null || String(match[1]).split('/').includes(String(capacity)))) {
    const [model, count, approximate = false] = match
    return {
      size: model.startsWith('double-') ? 'double' : 'single',
      url: `/models/boxes/${model}.glb`,
      capacity: count,
      approximate,
    } as const
  }

  // shortcut: new products use the generic preview until their 3MF is matched.
  const count = capacity ?? 50
  const size = count < 50 ? 'mini' : count < 100 ? 'single' : 'double'
  const caliber = calibers?.[0]
  const mid =
    size !== 'mini' && ['223', '223-rem', '556', '762x39', '7-62x39'].includes(caliber?.slug ?? '')
  const height = mid ? 'mid' : caliber?.group === 'RIFLE' ? 'high' : 'low'
  return { size, url: `/models/boxes/${size}-${height}.glb`, capacity, approximate: true } as const
}
