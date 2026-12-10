/**
 * Cartridge dimensions in mm after the CIP/SAAMI data sheets, keyed by caliber slug.
 * Same fields as cartridges.json of the boxloc-kombi skill (radii = diameter / 2):
 * rim_r/rim_t rim, gr_r/gr_l extractor groove, base_r case head, sh_y/sh_r shoulder start,
 * nk_y/nk_r neck start, case = case length, b_r bullet, bear = visible straight bullet part,
 * mep = meplat radius at the tip, oal = overall length.
 * Straight-walled cases have sh_y = nk_y = case and sh_r = nk_r = mouth radius.
 */
export interface Cartridge {
  rim_r: number
  rim_t: number
  gr_r: number
  gr_l: number
  base_r: number
  sh_y: number
  sh_r: number
  nk_y: number
  nk_r: number
  case: number
  b_r: number
  bear: number
  mep: number
  oal: number
}

// prettier-ignore
export const CARTRIDGES: Record<string, Cartridge> = {
  '9mm-luger': { rim_r: 4.98, rim_t: 1.27, gr_r: 4.4, gr_l: 0.9, base_r: 4.965, sh_y: 19.15, sh_r: 4.825, nk_y: 19.15, nk_r: 4.825, case: 19.15, b_r: 4.51, bear: 3, mep: 1, oal: 29.69 },
  '45-acp': { rim_r: 6.095, rim_t: 1.245, gr_r: 5.03, gr_l: 1, base_r: 6.045, sh_y: 22.81, sh_r: 6.005, nk_y: 22.81, nk_r: 6.005, case: 22.81, b_r: 5.735, bear: 2, mep: 1.6, oal: 32.39 },
  '22-lr': { rim_r: 3.53, rim_t: 1.09, gr_r: 2.875, gr_l: 0, base_r: 2.875, sh_y: 15.57, sh_r: 2.875, nk_y: 15.57, nk_r: 2.875, case: 15.57, b_r: 2.86, bear: 2.5, mep: 0.8, oal: 25.02 },
  '223-rem': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.19, gr_l: 1, base_r: 4.79, sh_y: 36.48, sh_r: 4.495, nk_y: 39.5, nk_r: 3.215, case: 44.7, b_r: 2.845, bear: 1.5, mep: 0.3, oal: 57.4 },
  '308-win': { rim_r: 6.005, rim_t: 1.37, gr_r: 5.195, gr_l: 1, base_r: 5.98, sh_y: 39.62, sh_r: 5.765, nk_y: 43.48, nk_r: 4.36, case: 51.18, b_r: 3.91, bear: 2, mep: 0.3, oal: 71.12 },
  '762x39': { rim_r: 5.675, rim_t: 1.5, gr_r: 4.78, gr_l: 1.2, base_r: 5.66, sh_y: 30.5, sh_r: 5.035, nk_y: 33, nk_r: 4.3, case: 38.7, b_r: 3.955, bear: 3, mep: 0.4, oal: 56 },
}

/**
 * Side view as an SVG path in mm: x centred on 0, tip at y = 0, base at y = oal.
 * Outline plus a line at the case mouth, like the line art on the printed lids.
 */
export function cartridgePath(c: Cartridge): string {
  const g1 = c.rim_t + c.gr_l
  const yb = c.case + c.bear
  const prof: [number, number][] = [
    [0, c.rim_r],
    [c.rim_t, c.rim_r],
    [c.rim_t, c.gr_r],
    [g1, c.gr_r],
    [g1 + 0.9, c.base_r],
    [c.sh_y, c.sh_r],
    [c.nk_y, c.nk_r],
    [c.case, c.nk_r],
    [c.case, c.b_r],
    [yb, c.b_r],
  ]
  // Tangent ogive from the bullet's straight part that ends exactly in the meplat at oal
  const lo = c.oal - yb
  const rr = c.b_r - c.mep
  const R = (rr ** 2 + lo ** 2) / (2 * rr)
  for (let i = 1; i <= 16; i++) {
    const y = (lo * i) / 16
    prof.push([yb + y, Math.sqrt(Math.max(R ** 2 - y ** 2, 0)) + c.mep + rr - R])
  }

  const pt = ([y, r]: [number, number]) => `${r.toFixed(2)} ${(c.oal - y).toFixed(2)}`
  const right = prof.map(pt)
  const left = [...prof].reverse().map(([y, r]) => pt([y, -r]))
  const mouth = (c.oal - c.case).toFixed(2)
  return `M${right.join('L')}L${left.join('L')}ZM${-c.b_r} ${mouth}H${c.b_r}`
}
