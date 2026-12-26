/**
 * Works out what colour is actually under a point on the page, then which bow reads best on it.
 * Layers are blended front to back; photographs are sampled from a tiny cached copy, so a black
 * skirt and the pale silk behind it give different answers within the same picture.
 */
export type Tone = 'light' | 'dark' | 'colour'
type RGBA = [number, number, number, number]

const parse = (css: string): RGBA | null => {
  const m = css.match(/^rgba?\(([^)]+)\)/)
  if (m) { const n = m[1].split(/[\s,/]+/).map(Number); return [n[0], n[1], n[2], n[3] ?? 1] }
  const s = css.match(/^color\(srgb ([^)]+)\)/) // what color-mix() computes to
  if (s) { const n = s[1].split(/[\s/]+/).map(Number); return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] }
  // Tailwind writes its /95 style opacities as oklab(): let the browser convert those.
  if (/^(oklab|oklch|lab|lch)\(/.test(css)) return convert(css)
  return null
}

let scratch: CanvasRenderingContext2D | null = null
const converted = new Map<string, RGBA>()
function convert(css: string): RGBA | null {
  const hit = converted.get(css)
  if (hit) return hit
  if (converted.size > 200) converted.clear() // mid-transition colours are all different
  scratch ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  if (!scratch) return null
  scratch.clearRect(0, 0, 1, 1)
  scratch.fillStyle = css
  scratch.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = scratch.getImageData(0, 0, 1, 1).data
  const out: RGBA = [r, g, b, a / 255]
  converted.set(css, out)
  return out
}

const SIZE = 40
const pixels = new WeakMap<HTMLImageElement, { src: string; data: Uint8ClampedArray | null }>()
function read(img: HTMLImageElement) {
  const src = img.currentSrc
  const hit = pixels.get(img)
  if (hit?.src === src) return hit.data
  let data: Uint8ClampedArray | null = null
  try {
    const c = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }).getContext('2d', { willReadFrequently: true })!
    c.drawImage(img, 0, 0, SIZE, SIZE)
    data = c.getImageData(0, 0, SIZE, SIZE).data
  } catch { /* a cross-origin picture: fall through to whatever is behind it */ }
  pixels.set(img, { src, data })
  return data
}

function fromImage(img: HTMLImageElement, x: number, y: number): RGBA | null {
  if (!img.complete || !img.naturalWidth) return null
  const r = img.getBoundingClientRect()
  if (!r.width || !r.height) return null
  const data = read(img)
  if (!data) return null
  // Undo object-fit to find the same spot in the original picture.
  const fit = getComputedStyle(img).objectFit
  const sx = r.width / img.naturalWidth, sy = r.height / img.naturalHeight
  const k = fit === 'cover' ? Math.max(sx, sy) : fit === 'contain' ? Math.min(sx, sy) : 0
  const w = k ? img.naturalWidth * k : r.width, h = k ? img.naturalHeight * k : r.height
  const u = (x - r.left - (r.width - w) / 2) / w, v = (y - r.top - (r.height - h) / 2) / h
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return null
  let R = 0, G = 0, B = 0, A = 0, n = 0
  const cx = Math.floor(u * SIZE), cy = Math.floor(v * SIZE)
  for (let j = Math.max(0, cy - 1); j <= Math.min(SIZE - 1, cy + 1); j++) for (let i = Math.max(0, cx - 1); i <= Math.min(SIZE - 1, cx + 1); i++) {
    const p = (j * SIZE + i) * 4, a = data[p + 3]
    R += data[p] * a; G += data[p + 1] * a; B += data[p + 2] * a; A += a; n++
  }
  return A ? [R / A, G / A, B / A, A / n / 255] : null
}

const gradient = (css: string): RGBA | null => {
  const stops = (css.match(/rgba?\([^)]+\)/g) ?? []).map(parse).filter((c): c is RGBA => !!c)
  if (!stops.length) return null
  return stops.reduce((t, c) => t.map((v, i) => v + c[i] / stops.length) as RGBA, [0, 0, 0, 0] as RGBA)
}

export function colourAt(stack: Element[], x: number, y: number): [number, number, number] {
  const out = [0, 0, 0]
  let left = 1 // how much still shows through from behind
  const add = (c: RGBA | null, opacity = 1) => {
    if (!c) return
    const a = c[3] * opacity * left
    out[0] += c[0] * a; out[1] += c[1] * a; out[2] += c[2] * a
    left -= a
  }
  for (const el of stack) {
    if (left < 0.06) break
    if (el instanceof HTMLImageElement) { add(fromImage(el, x, y)); continue }
    // Garments on the rail ignore the pointer themselves, so look inside their hit area.
    if (el.classList.contains('rk-garment')) { const p = el.querySelector<HTMLImageElement>('.rk-photo'); if (p) add(fromImage(p, x, y)); continue }
    const s = getComputedStyle(el)
    if (s.backgroundImage.includes('gradient')) add(gradient(s.backgroundImage), +s.opacity)
    add(parse(s.backgroundColor), +s.opacity)
  }
  return out.map((v) => v + 255 * left) as [number, number, number]
}

const lin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }

/** `was` adds a little stickiness so the bow never flickers along a borderline. */
export function toneOf([r, g, b]: [number, number, number], was: Tone): Tone {
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  const chroma = Math.max(r, g, b) - Math.min(r, g, b)
  if (L < (was === 'dark' ? 0.38 : 0.33)) return 'dark'
  if (L > 0.62 && chroma < (was === 'light' ? 20 : 17)) return 'light'
  return 'colour'
}
