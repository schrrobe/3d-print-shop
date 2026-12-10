/**
 * Cartridge dimensions in mm after the CIP/SAAMI data sheets, keyed by caliber slug.
 * Same fields as cartridges.json of the boxloc-kombi skill (radii = diameter / 2):
 * rim_r/rim_t rim, gr_r/gr_l extractor groove, base_r case head, sh_y/sh_r shoulder start,
 * nk_y/nk_r neck start, case = case length, b_r bullet, bear = visible straight bullet part,
 * mep = meplat radius at the tip, oal = overall length.
 * Sources: CIP TDCC sheets (bobp.cip-bobp.org), .280 AI after ANSI/SAAMI Z299.4.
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
  '25-acp': { rim_r: 3.83, rim_t: 1.1, gr_r: 3.17, gr_l: 1.67, base_r: 3.51, sh_y: 15.55, sh_r: 3.5, nk_y: 15.55, nk_r: 3.5, case: 15.55, b_r: 3.19, bear: 1.5, mep: 0.8, oal: 23 },
  '32-acp': { rim_r: 4.55, rim_t: 1.25, gr_r: 3.92, gr_l: 1.76, base_r: 4.28, sh_y: 17.2, sh_r: 4.26, nk_y: 17.2, nk_r: 4.26, case: 17.2, b_r: 3.92, bear: 1.5, mep: 1, oal: 25 },
  '357-mag': { rim_r: 5.59, rim_t: 1.52, gr_r: 4.82, gr_l: 0, base_r: 4.82, sh_y: 32.77, sh_r: 4.82, nk_y: 32.77, nk_r: 4.82, case: 32.77, b_r: 4.56, bear: 1.5, mep: 2, oal: 40.39 },
  '357-sig': { rim_r: 5.38, rim_t: 1.4, gr_r: 4.41, gr_l: 2.19, base_r: 5.38, sh_y: 16.48, sh_r: 5.38, nk_y: 18.16, nk_r: 4.84, case: 21.97, b_r: 4.51, bear: 1.5, mep: 1.4, oal: 28.96 },
  '38-special': { rim_r: 5.59, rim_t: 1.5, gr_r: 4.82, gr_l: 0, base_r: 4.82, sh_y: 29.34, sh_r: 4.82, nk_y: 29.34, nk_r: 4.82, case: 29.34, b_r: 4.56, bear: 2, mep: 1.4, oal: 39.37 },
  '38-super': { rim_r: 5.16, rim_t: 1.27, gr_r: 4.38, gr_l: 2.38, base_r: 4.88, sh_y: 22.86, sh_r: 4.88, nk_y: 22.86, nk_r: 4.88, case: 22.86, b_r: 4.52, bear: 2, mep: 1.4, oal: 32.51 },
  '380': { rim_r: 4.76, rim_t: 1.3, gr_r: 4.12, gr_l: 1.54, base_r: 4.76, sh_y: 17.33, sh_r: 4.76, nk_y: 17.33, nk_r: 4.76, case: 17.33, b_r: 4.52, bear: 1.5, mep: 1.4, oal: 25 },
  '40': { rim_r: 5.38, rim_t: 1.4, gr_r: 4.41, gr_l: 2.12, base_r: 5.38, sh_y: 21.59, sh_r: 5.37, nk_y: 21.59, nk_r: 5.37, case: 21.59, b_r: 5.08, bear: 1.5, mep: 2.5, oal: 28.83 },
  '44-mag': { rim_r: 6.53, rim_t: 1.52, gr_r: 5.8, gr_l: 0, base_r: 5.8, sh_y: 32.64, sh_r: 5.79, nk_y: 32.64, nk_r: 5.79, case: 32.64, b_r: 5.49, bear: 1.5, mep: 2.8, oal: 40.89 },
  '45-colt': { rim_r: 6.5, rim_t: 1.52, gr_r: 6.09, gr_l: 0, base_r: 6.09, sh_y: 32.64, sh_r: 6.09, nk_y: 32.64, nk_r: 6.09, case: 32.64, b_r: 5.79, bear: 1.5, mep: 3, oal: 40.64 },
  '454-casull': { rim_r: 6.55, rim_t: 1.52, gr_r: 5.83, gr_l: 0.88, base_r: 6.07, sh_y: 35.5, sh_r: 6.06, nk_y: 35.5, nk_r: 6.06, case: 35.5, b_r: 5.75, bear: 1.5, mep: 3, oal: 44.83 },
  '10mm': { rim_r: 5.4, rim_t: 1.4, gr_r: 4.41, gr_l: 2.14, base_r: 5.4, sh_y: 25.2, sh_r: 5.37, nk_y: 25.2, nk_r: 5.37, case: 25.2, b_r: 5.08, bear: 1.5, mep: 2.5, oal: 32 },
  '5-7x28': { rim_r: 3.9, rim_t: 1.14, gr_r: 3.3, gr_l: 2.24, base_r: 3.98, sh_y: 23.15, sh_r: 3.98, nk_y: 24.27, nk_r: 3.19, case: 28.9, b_r: 2.85, bear: 2, mep: 0.3, oal: 40.5 },
  '7-5-fk': { rim_r: 5.4, rim_t: 1.4, gr_r: 4.3, gr_l: 2.25, base_r: 5.4, sh_y: 21.01, sh_r: 5.38, nk_y: 23, nk_r: 4.22, case: 27, b_r: 3.9, bear: 1.5, mep: 1.2, oal: 35 },
  '17-hornet': { rim_r: 4.45, rim_t: 1.65, gr_r: 3.79, gr_l: 0, base_r: 3.79, sh_y: 26.6, sh_r: 3.73, nk_y: 29.32, nk_r: 2.46, case: 34.29, b_r: 2.19, bear: 2, mep: 0.3, oal: 43.69 },
  '204-ruger': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.21, gr_l: 1.97, base_r: 4.78, sh_y: 39.08, sh_r: 4.57, nk_y: 41.91, nk_r: 2.94, case: 46.99, b_r: 2.6, bear: 2.5, mep: 0.3, oal: 57.4 },
  '22-hornet': { rim_r: 4.45, rim_t: 1.65, gr_r: 3.79, gr_l: 0, base_r: 3.79, sh_y: 21.64, sh_r: 3.52, nk_y: 25.8, nk_r: 3.08, case: 35.64, b_r: 2.85, bear: 2, mep: 0.6, oal: 43.76 },
  '22-250': { rim_r: 6, rim_t: 1.24, gr_r: 5.2, gr_l: 1.98, base_r: 5.96, sh_y: 38.48, sh_r: 5.26, nk_y: 42.26, nk_r: 3.23, case: 48.46, b_r: 2.85, bear: 3, mep: 0.4, oal: 59.69 },
  '243-win': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.48, base_r: 5.98, sh_y: 39.62, sh_r: 5.76, nk_y: 45.83, nk_r: 3.5, case: 51.94, b_r: 3.08, bear: 3, mep: 0.4, oal: 68.83 },
  '25-06': { rim_r: 6, rim_t: 1.24, gr_r: 5.2, gr_l: 1.92, base_r: 5.98, sh_y: 49.48, sh_r: 5.6, nk_y: 55.52, nk_r: 3.69, case: 63.35, b_r: 3.27, bear: 3.5, mep: 0.4, oal: 82.55 },
  '270-win': { rim_r: 6, rim_t: 1.24, gr_r: 5.2, gr_l: 1.92, base_r: 5.98, sh_y: 49.49, sh_r: 5.6, nk_y: 54.77, nk_r: 3.91, case: 64.52, b_r: 3.53, bear: 3.5, mep: 0.4, oal: 84.84 },
  '280-ai': { rim_r: 6, rim_t: 1.24, gr_r: 5.2, gr_l: 1.92, base_r: 5.95, sh_y: 53.25, sh_r: 5.78, nk_y: 55.36, nk_r: 4, case: 64.14, b_r: 3.61, bear: 3.5, mep: 0.4, oal: 84.58 },
  '30-carbine': { rim_r: 4.57, rim_t: 1.27, gr_r: 3.94, gr_l: 1.63, base_r: 4.53, sh_y: 32.77, sh_r: 4.26, nk_y: 32.77, nk_r: 4.26, case: 32.77, b_r: 3.92, bear: 2, mep: 1.4, oal: 42.67 },
  '30-r-blaser': { rim_r: 6.75, rim_t: 1.4, gr_r: 6.1, gr_l: 0, base_r: 6.1, sh_y: 57.77, sh_r: 5.6, nk_y: 61.16, nk_r: 4.37, case: 68, b_r: 3.92, bear: 3.5, mep: 0.5, oal: 95 },
  '30-06': { rim_r: 6, rim_t: 1.24, gr_r: 5.2, gr_l: 1.92, base_r: 5.98, sh_y: 49.49, sh_r: 5.6, nk_y: 53.56, nk_r: 4.32, case: 63.35, b_r: 3.92, bear: 3.5, mep: 0.5, oal: 84.84 },
  '30-30': { rim_r: 6.42, rim_t: 1.6, gr_r: 5.36, gr_l: 0, base_r: 5.36, sh_y: 36.6, sh_r: 5.09, nk_y: 39.69, nk_r: 4.19, case: 51.8, b_r: 3.92, bear: 2.5, mep: 2, oal: 64.77 },
  '300-blackout': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.21, gr_l: 2.01, base_r: 4.8, sh_y: 27.2, sh_r: 4.58, nk_y: 28, nk_r: 4.24, case: 34.75, b_r: 3.92, bear: 2.5, mep: 0.4, oal: 57.4 },
  '300-prc': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.98, base_r: 6.76, sh_y: 53.89, sh_r: 6.54, nk_y: 57.72, nk_r: 4.33, case: 65.53, b_r: 3.92, bear: 4, mep: 0.3, oal: 93.98 },
  '300-rum': { rim_r: 6.78, rim_t: 1.27, gr_r: 6.04, gr_l: 2.48, base_r: 6.99, sh_y: 60.64, sh_r: 6.67, nk_y: 64.62, nk_r: 4.37, case: 72.39, b_r: 3.92, bear: 4, mep: 0.4, oal: 91.44 },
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
