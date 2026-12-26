import { bySlug } from './products'
import { outfits, type Outfit } from './outfits'

/**
 * How each outfit is pinned out on the page. Everything on a spread, garments, labels and arrows,
 * shares one drawing space, so an arrow always lands on its garment at any screen size.
 * Desktop is 1000 x 690 units, phones 1000 x 1300.
 */
export type Sheet = 'd' | 'm'
export const SHEET = { d: { w: 1000, h: 690 }, m: { w: 1000, h: 1300 } }
type Pt = [number, number]
export type Pin = {
  /** Garment: centre x, top y, width, tilt. */
  g: [number, number, number, number]
  /** Label: left x, top y, widest line. */
  t: [number, number, number]
  /** Arrow: where the pen starts, and the point it touches as a fraction of the garment. */
  from: Pt; to: Pt
  /** How far the curve bows, and whether the pen makes a little loop. */
  bend: number; loop?: boolean
}
type Pins = Record<Sheet, Pin>
const pin = (g: Pin['g'], t: Pin['t'], from: Pt, to: Pt, bend: number, loop?: boolean): Pin => ({ g, t, from, to, bend, loop })

// Four ways to lay out three pieces.
const skirted = (top: number, extra = 150): Pins[] => [
  { d: pin([440, 4, 330, -2], [725, 40, 300], [710, 74], [0.9, 0.2], -0.28), m: pin([390, 10, 560, -2], [715, 40, 285], [830, 300], [0.86, 0.5], -0.35) },
  { d: pin([450, top, 430, 2], [14, 270, 215], [92, 405], [0.05, 0.6], 0.32), m: pin([410, top * 1.7 - 5, 690, 2], [24, 1070, 440], [190, 1055], [0.22, 0.92], -0.3) },
  { d: pin([745, 400, extra, 9], [815, 590, 260], [800, 622], [0.4, 1.02], -0.4), m: pin([850, 500, extra * 1.45, 9], [620, 1070, 340], [830, 1055], [0.55, 1.04], 0.2) },
]
const layouts: Record<string, Pins[]> = {
  duchess: skirted(345),
  contessa: skirted(352),
  swan: skirted(348, 185),
  twirl: skirted(318),
  letter: [
    { d: pin([430, 4, 370, -3], [735, 40, 300], [720, 74], [0.86, 0.36], -0.28), m: pin([400, 10, 610, -3], [735, 40, 265], [840, 240], [0.95, 0.42], -0.35) },
    { d: pin([475, 262, 162, 3], [14, 470, 220], [205, 515], [0.1, 0.62], -0.3), m: pin([460, 450, 260, 3], [24, 830, 290], [230, 985], [0.1, 0.8], 0.35) },
    { d: pin([735, 400, 150, -10], [815, 590, 260], [800, 622], [0.4, 1.02], -0.4), m: pin([820, 640, 215, -10], [650, 1070, 340], [850, 1055], [0.5, 1.04], 0.25, true) },
  ],
  skating: [
    { d: pin([330, 4, 400, -5], [14, 470, 230], [105, 458], [0.12, 0.9], -0.3, true), m: pin([340, 10, 620, -5], [24, 790, 330], [150, 775], [0.17, 0.95], -0.25) },
    { d: pin([575, 100, 215, 4], [745, 40, 260], [730, 74], [0.86, 0.22], -0.3), m: pin([690, 210, 345, 4], [730, 20, 270], [900, 220], [0.9, 0.24], 0.35) },
    { d: pin([565, 268, 143, 2], [745, 540, 260], [730, 572], [0.88, 0.62], 0.3), m: pin([680, 530, 215, 2], [24, 1070, 400], [385, 1130], [0.06, 0.86], 0.25) },
  ],
  picnic: [
    { d: pin([330, 4, 410, -4], [14, 440, 230], [105, 428], [0.14, 0.95], -0.3, true), m: pin([345, 10, 630, -4], [24, 740, 330], [150, 725], [0.17, 0.99], -0.25) },
    { d: pin([585, 96, 265, 4], [765, 40, 260], [750, 74], [0.9, 0.2], -0.3), m: pin([700, 190, 420, 4], [740, 10, 260], [915, 210], [0.9, 0.2], 0.3) },
    { d: pin([570, 268, 143, 1], [745, 540, 260], [730, 572], [0.88, 0.62], 0.3), m: pin([685, 530, 215, 1], [24, 1070, 400], [385, 1130], [0.06, 0.86], 0.25) },
  ],
  'second-act': [
    { d: pin([510, 4, 280, 2], [745, 40, 260], [730, 74], [0.92, 0.18], -0.3), m: pin([620, 10, 470, 2], [24, 10, 300], [325, 60], [0.04, 0.16], -0.35) },
    { d: pin([510, 338, 420, -2], [775, 540, 260], [760, 572], [0.97, 0.62], 0.3), m: pin([610, 580, 680, -2], [560, 1070, 420], [800, 1055], [0.68, 0.95], 0.3) },
    { d: pin([205, 50, 235, -7], [14, 490, 230], [100, 478], [0.36, 0.96], -0.3, true), m: pin([215, 240, 370, -7], [24, 900, 240], [120, 885], [0.4, 0.98], -0.3) },
  ],
}
export type Spread = { outfit: Outfit; pieces: { slug: string; colour: number; z: number; pins: Pins }[] }
export const spreads: Spread[] = outfits.map((o) => ({ outfit: o, pieces: o.laid.map((l, i) => ({ slug: l.slug, colour: l.colour ?? 0, z: l.z ?? 1, pins: layouts[o.id][i] })) }))

/** A pen stroke from label to garment: a bowed line with a slight tremor, then two flicks for the head. */
export function arrow(p: Pin, slug: string, sheet: Sheet) {
  const pr = bySlug(slug)!, [cx, y, w, r] = p.g, h = (w * pr.h) / pr.w
  const a = (r * Math.PI) / 180, lx = (p.to[0] - 0.5) * w, ly = (p.to[1] - 0.5) * h
  const T: Pt = [cx + lx * Math.cos(a) - ly * Math.sin(a), y + h / 2 + lx * Math.sin(a) + ly * Math.cos(a)]
  const F = p.from, dx = T[0] - F[0], dy = T[1] - F[1], len = Math.hypot(dx, dy)
  const C: Pt = [(F[0] + T[0]) / 2 - dy * p.bend * 1.6, (F[1] + T[1]) / 2 + dx * p.bend * 1.6]
  const N = 44, R = p.loop ? Math.min(len * 0.13, 34) : 0, k = sheet === 'm' ? 1.9 : 1, pts: Pt[] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t, s = Math.min(1, Math.max(0, (t - 0.3) / 0.36)) * Math.PI * 2
    const tx = 2 * u * (C[0] - F[0]) + 2 * t * (T[0] - C[0]), ty = 2 * u * (C[1] - F[1]) + 2 * t * (T[1] - C[1]), n = Math.hypot(tx, ty) || 1
    const along = R * Math.sin(s) * 1.5, side = R * (1 - Math.cos(s)) + Math.sin(t * 9 + len) * 1.1 * k * Math.sin(t * Math.PI)
    pts.push([u * u * F[0] + 2 * u * t * C[0] + t * t * T[0] + (tx / n) * along - (ty / n) * side, u * u * F[1] + 2 * u * t * C[1] + t * t * T[1] + (ty / n) * along + (tx / n) * side])
  }
  const at = Math.atan2(T[1] - C[1], T[0] - C[0]), head = 17 * k
  const flick = (d: number, l: number) => `${(T[0] - Math.cos(at + d) * l).toFixed(1)} ${(T[1] - Math.sin(at + d) * l).toFixed(1)}`
  const f = (q: Pt) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`
  return { line: 'M' + pts.map(f).join('L'), head: `M${flick(0.5, head)}L${f(T)}L${flick(-0.42, head * 1.08)}` }
}
