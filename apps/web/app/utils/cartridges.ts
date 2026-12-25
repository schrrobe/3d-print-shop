/**
 * Cartridge dimensions in mm after the CIP/SAAMI data sheets, keyed by caliber slug.
 * Same fields as cartridges.json of the boxloc-kombi skill (radii = diameter / 2):
 * rim_r/rim_t rim, gr_r/gr_l extractor groove, base_r case head, sh_y/sh_r shoulder start,
 * nk_y/nk_r neck start, case = case length, b_r bullet, bear = visible straight bullet part,
 * mep = flat tip radius (zero for round noses), oal = overall length.
 * Sources: CIP TDCC sheets (bobp.cip-bobp.org); .280 AI, 22 Creedmoor and 8.6 Blackout
 * after SAAMI; 5.56 / 7.62x51 use the CIP .223 Rem / .308 Win sheets.
 * Straight-walled cases have sh_y = nk_y = case and sh_r = nk_r = mouth radius.
 * Belted cases add belt_r / belt_y (belt radius / top of the belt from the base).
 * Shotshells have no bullet: bear = 0, mep = b_r, oal = case.
 * crimpedLength approximates the loaded shell in the 3D preview of the shortest box variant.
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
  crimpedLength?: number
  rings?: number
  belt_r?: number
  belt_y?: number
}

// prettier-ignore
export const CARTRIDGES: Record<string, Cartridge> = {
  '9mm-luger': { rim_r: 4.98, rim_t: 1.27, gr_r: 4.4, gr_l: 0.9, base_r: 4.965, sh_y: 19.15, sh_r: 4.825, nk_y: 19.15, nk_r: 4.825, case: 19.15, b_r: 4.51, bear: 3, mep: 0, oal: 29.69 },
  '45-acp': { rim_r: 6.095, rim_t: 1.245, gr_r: 5.03, gr_l: 1, base_r: 6.045, sh_y: 22.81, sh_r: 6.005, nk_y: 22.81, nk_r: 6.005, case: 22.81, b_r: 5.735, bear: 2, mep: 0, oal: 32.39 },
  '22-lr': { rim_r: 3.53, rim_t: 1.09, gr_r: 2.875, gr_l: 0, base_r: 2.875, sh_y: 15.57, sh_r: 2.875, nk_y: 15.57, nk_r: 2.875, case: 15.57, b_r: 2.86, bear: 2.5, mep: 0, rings: 2, oal: 25.02 },
  '222-rem': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.215, gr_l: 0.97, base_r: 4.79, sh_y: 32.13, sh_r: 4.535, nk_y: 35.24, nk_r: 3.215, case: 43.18, b_r: 2.85, bear: 1.5, mep: 0.3, oal: 54.1 },
  '223-rem': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.19, gr_l: 1, base_r: 4.79, sh_y: 36.48, sh_r: 4.495, nk_y: 39.5, nk_r: 3.215, case: 44.7, b_r: 2.845, bear: 1.5, mep: 0.3, oal: 57.4 },
  '308-win': { rim_r: 6.005, rim_t: 1.37, gr_r: 5.195, gr_l: 1, base_r: 5.98, sh_y: 39.62, sh_r: 5.765, nk_y: 43.48, nk_r: 4.36, case: 51.18, b_r: 3.91, bear: 2, mep: 0.3, oal: 71.12 },
  '762x39': { rim_r: 5.675, rim_t: 1.5, gr_r: 4.78, gr_l: 1.2, base_r: 5.66, sh_y: 30.5, sh_r: 5.035, nk_y: 33, nk_r: 4.3, case: 38.7, b_r: 3.955, bear: 3, mep: 0.4, oal: 56 },
  '25-acp': { rim_r: 3.83, rim_t: 1.1, gr_r: 3.17, gr_l: 1.67, base_r: 3.51, sh_y: 15.55, sh_r: 3.5, nk_y: 15.55, nk_r: 3.5, case: 15.55, b_r: 3.19, bear: 1.5, mep: 0, oal: 23 },
  '32-acp': { rim_r: 4.55, rim_t: 1.25, gr_r: 3.92, gr_l: 1.76, base_r: 4.28, sh_y: 17.2, sh_r: 4.26, nk_y: 17.2, nk_r: 4.26, case: 17.2, b_r: 3.92, bear: 1.5, mep: 0, oal: 25 },
  '357-mag': { rim_r: 5.59, rim_t: 1.52, gr_r: 4.82, gr_l: 0, base_r: 4.82, sh_y: 32.77, sh_r: 4.82, nk_y: 32.77, nk_r: 4.82, case: 32.77, b_r: 4.56, bear: 1.5, mep: 2, oal: 40.39 },
  '357-sig': { rim_r: 5.38, rim_t: 1.4, gr_r: 4.41, gr_l: 2.19, base_r: 5.38, sh_y: 16.48, sh_r: 5.38, nk_y: 18.16, nk_r: 4.84, case: 21.97, b_r: 4.51, bear: 1.5, mep: 1.4, oal: 28.96 },
  '38-special': { rim_r: 5.59, rim_t: 1.5, gr_r: 4.82, gr_l: 0, base_r: 4.82, sh_y: 29.34, sh_r: 4.82, nk_y: 29.34, nk_r: 4.82, case: 29.34, b_r: 4.56, bear: 2, mep: 0, oal: 39.37 },
  '38-super': { rim_r: 5.16, rim_t: 1.27, gr_r: 4.38, gr_l: 2.38, base_r: 4.88, sh_y: 22.86, sh_r: 4.88, nk_y: 22.86, nk_r: 4.88, case: 22.86, b_r: 4.52, bear: 2, mep: 0, oal: 32.51 },
  '380': { rim_r: 4.76, rim_t: 1.3, gr_r: 4.12, gr_l: 1.54, base_r: 4.76, sh_y: 17.33, sh_r: 4.76, nk_y: 17.33, nk_r: 4.76, case: 17.33, b_r: 4.52, bear: 1.5, mep: 0, oal: 25 },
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
  '30-carbine': { rim_r: 4.57, rim_t: 1.27, gr_r: 3.94, gr_l: 1.63, base_r: 4.53, sh_y: 32.77, sh_r: 4.26, nk_y: 32.77, nk_r: 4.26, case: 32.77, b_r: 3.92, bear: 2, mep: 0, oal: 42.67 },
  '30-r-blaser': { rim_r: 6.75, rim_t: 1.4, gr_r: 6.1, gr_l: 0, base_r: 6.1, sh_y: 57.77, sh_r: 5.6, nk_y: 61.16, nk_r: 4.37, case: 68, b_r: 3.92, bear: 3.5, mep: 0.5, oal: 95 },
  '30-06': { rim_r: 6, rim_t: 1.24, gr_r: 5.2, gr_l: 1.92, base_r: 5.98, sh_y: 49.49, sh_r: 5.6, nk_y: 53.56, nk_r: 4.32, case: 63.35, b_r: 3.92, bear: 3.5, mep: 0.5, oal: 84.84 },
  '30-30': { rim_r: 6.42, rim_t: 1.6, gr_r: 5.36, gr_l: 0, base_r: 5.36, sh_y: 36.6, sh_r: 5.09, nk_y: 39.69, nk_r: 4.19, case: 51.8, b_r: 3.92, bear: 2.5, mep: 2, oal: 64.77 },
  '300-blackout': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.21, gr_l: 2.01, base_r: 4.8, sh_y: 27.2, sh_r: 4.58, nk_y: 28, nk_r: 4.24, case: 34.75, b_r: 3.92, bear: 2.5, mep: 0.4, oal: 57.4 },
  '300-prc': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.98, base_r: 6.76, sh_y: 53.89, sh_r: 6.54, nk_y: 57.72, nk_r: 4.33, case: 65.53, b_r: 3.92, bear: 4, mep: 0.3, oal: 93.98 },
  '300-rum': { rim_r: 6.78, rim_t: 1.27, gr_r: 6.04, gr_l: 2.48, base_r: 6.99, sh_y: 60.64, sh_r: 6.67, nk_y: 64.62, nk_r: 4.37, case: 72.39, b_r: 3.92, bear: 4, mep: 0.4, oal: 91.44 },
  '300-weatherby': { rim_r: 6.75, rim_t: 1.3, gr_r: 5.8, gr_l: 2.19, base_r: 6.5, sh_y: 59.62, sh_r: 6.25, nk_y: 61.86, nk_r: 4.28, case: 71.75, b_r: 3.92, bear: 4, mep: 0.4, oal: 90.42, belt_r: 6.75, belt_y: 5.56 },
  '300-win-mag': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.97, base_r: 6.51, sh_y: 55.78, sh_r: 6.21, nk_y: 59.85, nk_r: 4.32, case: 66.55, b_r: 3.92, bear: 4, mep: 0.4, oal: 84.84, belt_r: 6.75, belt_y: 5.59 },
  '303-british': { rim_r: 6.86, rim_t: 1.63, gr_r: 5.84, gr_l: 0, base_r: 5.84, sh_y: 45.47, sh_r: 5.09, nk_y: 48.01, nk_r: 4.29, case: 56.44, b_r: 3.96, bear: 3, mep: 0.5, oal: 78.11 },
  '338-arc': { rim_r: 5.6, rim_t: 1.5, gr_r: 4.78, gr_l: 2.03, base_r: 5.61, sh_y: 23.88, sh_r: 5.46, nk_y: 25.22, nk_r: 4.68, case: 33.02, b_r: 4.29, bear: 3, mep: 0.4, oal: 57.4 },
  '338-lapua-mag': { rim_r: 7.46, rim_t: 1.52, gr_r: 6.62, gr_l: 1.6, base_r: 7.46, sh_y: 54.9, sh_r: 6.91, nk_y: 60.89, nk_r: 4.71, case: 69.2, b_r: 4.3, bear: 4, mep: 0.3, oal: 93.5 },
  '338-win-mag': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.97, base_r: 6.51, sh_y: 51.82, sh_r: 6.24, nk_y: 55.11, nk_r: 4.68, case: 63.5, b_r: 4.3, bear: 4, mep: 0.5, oal: 84.84, belt_r: 6.75, belt_y: 5.59 },
  '35-whelen': { rim_r: 6, rim_t: 1.24, gr_r: 5.2, gr_l: 1.92, base_r: 5.98, sh_y: 49.48, sh_r: 5.6, nk_y: 51.6, nk_r: 4.93, case: 63.35, b_r: 4.56, bear: 3, mep: 1, oal: 84.84 },
  '350-legend': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.21, gr_l: 2.36, base_r: 4.96, sh_y: 43.43, sh_r: 4.8, nk_y: 43.43, nk_r: 4.8, case: 43.43, b_r: 4.54, bear: 2, mep: 1.2, oal: 57.4 },
  '375-hh': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.69, base_r: 6.51, sh_y: 61.27, sh_r: 5.68, nk_y: 63.44, nk_r: 5.11, case: 72.39, b_r: 4.78, bear: 3.5, mep: 1, oal: 91.44, belt_r: 6.78, belt_y: 5.59 },
  '416-rigby': { rim_r: 7.495, rim_t: 1.65, gr_r: 6.35, gr_l: 1.26, base_r: 7.48, sh_y: 59.77, sh_r: 6.86, nk_y: 60.96, nk_r: 5.675, case: 73.66, b_r: 5.285, bear: 0, mep: 0.52, oal: 95.25 },
  '45-70': { rim_r: 7.72, rim_t: 1.78, gr_r: 6.42, gr_l: 0, base_r: 6.42, sh_y: 53.47, sh_r: 6.09, nk_y: 53.47, nk_r: 6.09, case: 53.47, b_r: 5.82, bear: 2.5, mep: 3, oal: 64.77 },
  '450-bushmaster': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.4, base_r: 6.35, sh_y: 43.18, sh_r: 6.09, nk_y: 43.18, nk_r: 6.09, case: 43.18, b_r: 5.75, bear: 2, mep: 0.8, oal: 57.4 },
  '22-arc': { rim_r: 5.6, rim_t: 1.5, gr_r: 4.8, gr_l: 1.99, base_r: 5.61, sh_y: 29.24, sh_r: 5.46, nk_y: 33.12, nk_r: 3.21, case: 38.74, b_r: 2.85, bear: 3, mep: 0.3, oal: 57.4 },
  '22-creedmoor': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.51, base_r: 5.97, sh_y: 37.85, sh_r: 5.88, nk_y: 42.38, nk_r: 3.25, case: 48.77, b_r: 2.85, bear: 3, mep: 0.3, oal: 68.58 },
  '556': { rim_r: 4.8, rim_t: 1.14, gr_r: 4.21, gr_l: 1.99, base_r: 4.79, sh_y: 36.52, sh_r: 4.5, nk_y: 39.55, nk_r: 3.21, case: 44.7, b_r: 2.85, bear: 3, mep: 0.4, oal: 57.4 },
  '5-6x50r-mag': { rim_r: 5.45, rim_t: 1.4, gr_r: 4.79, gr_l: 0, base_r: 4.79, sh_y: 40.26, sh_r: 4.5, nk_y: 43.23, nk_r: 3.24, case: 50, b_r: 2.85, bear: 2.5, mep: 0.4, oal: 61 },
  '6-5-creedmoor': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.47, base_r: 5.97, sh_y: 37.84, sh_r: 5.87, nk_y: 41.52, nk_r: 3.75, case: 48.77, b_r: 3.36, bear: 3, mep: 0.3, oal: 71.76 },
  '6-5-grendel': { rim_r: 5.6, rim_t: 1.5, gr_r: 4.8, gr_l: 2, base_r: 5.61, sh_y: 29.21, sh_r: 5.46, nk_y: 32.25, nk_r: 3.72, case: 38.61, b_r: 3.35, bear: 3, mep: 0.3, oal: 57.4 },
  '6-5-prc': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.97, base_r: 6.75, sh_y: 39.84, sh_r: 6.55, nk_y: 44.65, nk_r: 3.77, case: 51.56, b_r: 3.36, bear: 3, mep: 0.3, oal: 75.06 },
  '6-5x55-se': { rim_r: 6.1, rim_t: 1.5, gr_r: 5.25, gr_l: 1.75, base_r: 6.1, sh_y: 43.49, sh_r: 5.52, nk_y: 47.13, nk_r: 3.76, case: 55, b_r: 3.35, bear: 3.5, mep: 0.4, oal: 80 },
  '6xc': { rim_r: 5.97, rim_t: 1.35, gr_r: 5.15, gr_l: 2.51, base_r: 5.96, sh_y: 36.85, sh_r: 5.76, nk_y: 40.81, nk_r: 3.48, case: 48.3, b_r: 3.09, bear: 3, mep: 0.3, oal: 70 },
  // 6 mm BR Norma, CIP TDCC Tab. I, p. 12.
  '6mm-br': { rim_r: 6.005, rim_t: 1.37, gr_r: 5.195, gr_l: 1.4, base_r: 5.98, sh_y: 27.3, sh_r: 5.84, nk_y: 31.44, nk_r: 3.435, case: 39.62, b_r: 3.09, bear: 3, mep: 0.3, oal: 62 },
  '6mm-arc': { rim_r: 5.6, rim_t: 1.5, gr_r: 4.78, gr_l: 2.02, base_r: 5.6, sh_y: 28.47, sh_r: 5.46, nk_y: 31.9, nk_r: 3.48, case: 37.85, b_r: 3.09, bear: 2.5, mep: 0.3, oal: 57.4 },
  '6-creedmoor': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.48, base_r: 5.98, sh_y: 37.84, sh_r: 5.87, nk_y: 41.94, nk_r: 3.5, case: 48.77, b_r: 3.09, bear: 3, mep: 0.3, oal: 71.12 },
  '7-5x55-swiss': { rim_r: 6.33, rim_t: 1.65, gr_r: 5.15, gr_l: 1.81, base_r: 6.32, sh_y: 44.58, sh_r: 5.82, nk_y: 47.08, nk_r: 4.29, case: 55.6, b_r: 3.89, bear: 3.5, mep: 0.4, oal: 77.7 },
  '7-62x51': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.48, base_r: 5.98, sh_y: 39.62, sh_r: 5.76, nk_y: 43.48, nk_r: 4.36, case: 51.18, b_r: 3.92, bear: 3.5, mep: 0.4, oal: 71.12 },
  '7-62x54r': { rim_r: 7.24, rim_t: 1.6, gr_r: 6.18, gr_l: 0, base_r: 6.18, sh_y: 39.7, sh_r: 5.8, nk_y: 44.3, nk_r: 4.26, case: 53.72, b_r: 3.96, bear: 3.5, mep: 0.4, oal: 77.16 },
  '7mm-prc': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.97, base_r: 6.75, sh_y: 46.21, sh_r: 6.58, nk_y: 50.63, nk_r: 4.03, case: 57.91, b_r: 3.61, bear: 3.5, mep: 0.3, oal: 84.84 },
  '7mm-rum': { rim_r: 6.78, rim_t: 1.27, gr_r: 6.04, gr_l: 2.48, base_r: 7, sh_y: 60.64, sh_r: 6.67, nk_y: 65.1, nk_r: 4.09, case: 72.39, b_r: 3.62, bear: 4, mep: 0.4, oal: 91.44 },
  '7mm-rem-mag': { rim_r: 6.75, rim_t: 1.27, gr_r: 6.04, gr_l: 1.97, base_r: 6.51, sh_y: 51.82, sh_r: 6.24, nk_y: 56.61, nk_r: 4, case: 63.5, b_r: 3.62, bear: 3.5, mep: 0.4, oal: 83.57, belt_r: 6.75, belt_y: 5.59 },
  '7x64': { rim_r: 5.975, rim_t: 1.3, gr_r: 5.25, gr_l: 1, base_r: 5.925, sh_y: 51.5, sh_r: 5.4, nk_y: 55.37, nk_r: 3.975, case: 64, b_r: 3.625, bear: 3.5, mep: 0.4, oal: 84 },
  '7mm-08': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.48, base_r: 5.98, sh_y: 39.62, sh_r: 5.76, nk_y: 44.47, nk_r: 4, case: 51.69, b_r: 3.62, bear: 3, mep: 0.4, oal: 71.12 },
  '8-5x55-blaser': { rim_r: 6.79, rim_t: 1.37, gr_r: 6.09, gr_l: 2.25, base_r: 6.92, sh_y: 42.38, sh_r: 6.58, nk_y: 45.68, nk_r: 4.68, case: 54.7, b_r: 4.29, bear: 3.5, mep: 0.4, oal: 75.84 },
  '8-5x63': { rim_r: 6.005, rim_t: 1.24, gr_r: 5.2, gr_l: 1.06, base_r: 5.945, sh_y: 53.42, sh_r: 5.735, nk_y: 54.69, nk_r: 4.665, case: 63, b_r: 4.295, bear: 0, mep: 0.52, oal: 84 },
  '8-6-blackout': { rim_r: 6, rim_t: 1.37, gr_r: 5.2, gr_l: 2.51, base_r: 5.97, sh_y: 32.26, sh_r: 5.89, nk_y: 34.4, nk_r: 4.65, case: 42.8, b_r: 4.3, bear: 3, mep: 0.4, oal: 71.37 },
  '8x57-is': { rim_r: 5.97, rim_t: 1.3, gr_r: 5.25, gr_l: 1.89, base_r: 5.97, sh_y: 46.2, sh_r: 5.47, nk_y: 48.9, nk_r: 4.54, case: 57, b_r: 4.11, bear: 3.5, mep: 0.5, oal: 82 },
  '8x68s': { rim_r: 6.5, rim_t: 1.4, gr_r: 5.6, gr_l: 2.1, base_r: 6.65, sh_y: 53.2, sh_r: 6.08, nk_y: 59, nk_r: 4.57, case: 67.5, b_r: 4.11, bear: 3.5, mep: 0.5, oal: 87 },
  '9-3x62': { rim_r: 5.97, rim_t: 1.3, gr_r: 5.25, gr_l: 1.9, base_r: 6.05, sh_y: 51.79, sh_r: 5.72, nk_y: 54.22, nk_r: 4.96, case: 62, b_r: 4.65, bear: 3, mep: 0.8, oal: 83.6 },
  '10-3x68-mag': { rim_r: 6.755, rim_t: 1.27, gr_r: 6.035, gr_l: 1.61, base_r: 6.515, sh_y: 55, sh_r: 6.21, nk_y: 56.33, nk_r: 5.59, case: 68, b_r: 5.255, bear: 6, mep: 0.415, oal: 91.44, belt_r: 6.755, belt_y: 5.59 },
  '410': { rim_r: 6.8, rim_t: 1.55, gr_r: 6, gr_l: 0, base_r: 6, sh_y: 76, sh_r: 5.88, nk_y: 76, nk_r: 5.88, case: 76, b_r: 5.88, bear: 0, mep: 5.88, oal: 76, crimpedLength: 56 },
  '12-gauge': { rim_r: 11.22, rim_t: 1.85, gr_r: 10.3, gr_l: 0, base_r: 10.3, sh_y: 69.8, sh_r: 10.1, nk_y: 69.8, nk_r: 10.1, case: 69.8, b_r: 10.1, bear: 0, mep: 10.1, oal: 69.8, crimpedLength: 62 },
  '16-gauge': { rim_r: 10.32, rim_t: 1.65, gr_r: 9.45, gr_l: 0, base_r: 9.45, sh_y: 69.8, sh_r: 9.28, nk_y: 69.8, nk_r: 9.28, case: 69.8, b_r: 9.28, bear: 0, mep: 9.28, oal: 69.8, crimpedLength: 62 },
  '20-gauge': { rim_r: 9.7, rim_t: 1.55, gr_r: 8.85, gr_l: 0, base_r: 8.85, sh_y: 69.8, sh_r: 8.68, nk_y: 69.8, nk_r: 8.68, case: 69.8, b_r: 8.68, bear: 0, mep: 8.68, oal: 69.8, crimpedLength: 62 },
  '28-gauge': { rim_r: 8.7, rim_t: 1.55, gr_r: 7.92, gr_l: 0, base_r: 7.92, sh_y: 69.8, sh_r: 7.78, nk_y: 69.8, nk_r: 7.78, case: 69.8, b_r: 7.78, bear: 0, mep: 7.78, oal: 69.8, crimpedLength: 62 },
  '17hmr': { rim_r: 3.73, rim_t: 1.27, gr_r: 3.08, gr_l: 0, base_r: 3.08, sh_y: 22.2, sh_r: 3.08, nk_y: 23.54, nk_r: 2.45, case: 27.03, b_r: 2.19, bear: 1.5, mep: 0.3, oal: 34.67 },
  '22wmr': { rim_r: 3.73, rim_t: 1.27, gr_r: 3.08, gr_l: 0, base_r: 3.08, sh_y: 26.8, sh_r: 3.08, nk_y: 26.8, nk_r: 3.08, case: 26.8, b_r: 2.85, bear: 1.5, mep: 0, oal: 34.29 },
}

// The shop and the seed data use different slugs for the same calibers.
const aliases = new Map([
  ['9mm', '9mm-luger'],
  ['22lr', '22-lr'],
  ['223', '223-rem'],
  ['308', '308-win'],
  ['7-62x39', '762x39'],
])

export function cartridgeFor(slug: string) {
  const key = aliases.get(slug) ?? slug
  return Object.hasOwn(CARTRIDGES, key) ? CARTRIDGES[key] : undefined
}

/** Side view in mm, centred on x = 0 with the tip at y = 0. */
export function cartridgePath(c: Cartridge): string {
  const rim = c.oal - c.rim_t
  const groove = rim - c.gr_l
  const mouth = c.oal - c.case
  const nose = mouth - c.bear
  const side: [number, number][] = [
    [c.rim_r, c.oal],
    [c.rim_r, rim],
    [c.gr_r, rim],
    [c.gr_r, groove],
  ]
  if (c.belt_r && c.belt_y) {
    side.push([c.belt_r, groove - 0.4], [c.belt_r, c.oal - c.belt_y], [c.base_r, c.oal - c.belt_y])
  } else {
    side.push([c.base_r, groove - 0.9])
  }
  side.push(
    [c.sh_r, c.oal - c.sh_y],
    [c.nk_r, c.oal - c.nk_y],
    [c.nk_r, mouth],
    [c.b_r, mouth],
    [c.b_r, nose],
  )

  const line = (r: number, y: number) => `M${-r} ${y}H${r}`
  let details = c.gr_l ? line(c.base_r, groove - 0.9) : line(c.gr_r, rim)
  let tip: string
  if (c.case === c.oal) {
    // The shotshell drawings show a metal head and three ribs on the hull.
    tip = `H${-c.b_r}`
    const head = c.oal * 0.8
    details += line(c.nk_r, head)
    for (const x of [-c.nk_r / 2, 0, c.nk_r / 2]) details += `M${x} 0V${head}`
  } else {
    details += line(c.b_r, mouth)
    const rings = c.rings ?? 0
    for (let i = 1; i <= rings; i++) details += line(c.b_r, mouth - (i * c.bear) / (rings + 1))
    if (c.mep === 0) {
      tip = `A${c.b_r} ${nose} 0 0 0 ${-c.b_r} ${nose}`
    } else {
      // Circular arcs tangent to the straight sides, ending at the flat tip.
      const offset = c.b_r - c.mep
      const radius = (offset ** 2 + nose ** 2) / (2 * offset)
      const arc = `A${radius} ${radius} 0 0 0`
      tip = `${arc} ${c.mep} 0H${-c.mep}${arc} ${-c.b_r} ${nose}`
    }
  }

  const right = side.map(([x, y]) => `${x} ${y}`).join('L')
  const left = side
    .reverse()
    .map(([x, y]) => `${-x} ${y}`)
    .join('L')
  return `M${right}${tip}L${left}Z${details}`
}
