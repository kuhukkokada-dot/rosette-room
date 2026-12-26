/**
 * Plays numbered stills on a canvas like a film you can drag in either direction.
 *
 * The source MP4 has a single keyframe, so seeking it backwards means decoding from the start
 * every time. Here each frame is its own picture: compressed frames are all kept, and a moving
 * window around the playhead is kept decoded, so any neighbour can be drawn at once.
 */
export const FRAMES = 144
const AHEAD = 26, BEHIND = 9, KEY = 6 // every 6th frame stays decoded, as a landing spot for fast flicks
const LANES = Math.max(4, Math.min(10, (typeof navigator === 'undefined' ? 4 : navigator.hardwareConcurrency || 4)))

export type Film = { seek: (frame: number) => void; rest: () => void; wake: () => void; destroy: () => void; readonly shown: number; readonly want: number }

export function createFilm(canvas: HTMLCanvasElement, url: (i: number) => string, on: { first: () => void; progress: (p: number) => void }): Film {
  const ctx = canvas.getContext('2d', { alpha: false })!
  const blobs: (Blob | null)[] = Array(FRAMES).fill(null)
  const tries = new Uint8Array(FRAMES), asked = new Uint8Array(FRAMES)
  const ready = new Map<number, ImageBitmap>(), decoding = new Set<number>()
  const stop = new AbortController()
  let want = 0, shown = -1, dir = 1, speed = 0, loads = 0, loaded = 0, awake = true, dead = false

  // Coarse to fine: a complete, if sparse, film arrives within the first few requests.
  const order = [...new Set([0, 1, 2, 3, 4, FRAMES - 1, ...[8, 4, 2, 1].flatMap((s) => Array.from({ length: Math.ceil(FRAMES / s) }, (_, i) => i * s))])]

  const keep = (i: number) => {
    const d = (i - want) * dir
    return i % KEY === 0 || i === FRAMES - 1 || (d >= -BEHIND && d <= AHEAD)
  }
  const draw = (i: number) => {
    const b = ready.get(i)
    if (!b || i === shown) return
    ctx.drawImage(b, 0, 0, canvas.width, canvas.height)
    if (shown < 0) on.first()
    shown = i
  }
  /** Show the wanted frame, or the nearest decoded one if that is closer than what is on screen. */
  const show = () => {
    if (ready.has(want)) return draw(want)
    let best = shown, gap = shown < 0 ? Infinity : Math.abs(shown - want)
    for (const i of ready.keys()) { const g = Math.abs(i - want); if (g < gap) { gap = g; best = i } }
    if (best !== shown) draw(best)
  }

  const decode = () => {
    if (dead || !awake) return
    start(want)
    // In a fast flick, decode only the frames the playhead will actually land on, further ahead.
    const step = Math.max(1, Math.min(4, Math.round(speed)))
    for (let n = 1; decoding.size < LANES && n * step <= AHEAD; n++) start(want + n * step * dir)
    if (step > 1) return
    for (let n = 1; decoding.size < LANES && n <= BEHIND; n++) start(want - n * dir)
    for (let i = 0; decoding.size < 3 && i < FRAMES; i += KEY) start(i)
  }
  const start = (i: number) => {
    const blob = blobs[i]
    if (!blob || ready.has(i) || decoding.has(i) || !keep(i)) return
    decoding.add(i)
    createImageBitmap(blob).then((b) => {
      decoding.delete(i)
      if (dead || !awake || !keep(i)) b.close()
      else { ready.set(i, b); if (shown !== want) show() }
      decode()
    }, () => { decoding.delete(i); blobs[i] = null })
  }

  const next = () => {
    for (let n = 0; n <= 6; n++) for (const i of [want + n * dir, want - n * dir]) if (i >= 0 && i < FRAMES && !asked[i]) return i
    return order.find((i) => !asked[i])
  }
  const load = () => {
    while (!dead && awake && loads < 8) {
      const i = next()
      if (i === undefined) return
      asked[i] = 1; loads++
      fetch(url(i), { signal: stop.signal }).then((r) => { if (!r.ok) throw r.status; return r.blob() }).then((b) => {
        blobs[i] = b
        on.progress(++loaded / FRAMES)
        if (keep(i)) decode()
      }).catch(() => { if (!dead && ++tries[i] < 3) asked[i] = 0 }).finally(() => { loads--; load() })
    }
  }
  load()

  return {
    get shown() { return shown },
    get want() { return want },
    seek(frame) {
      const f = Math.max(0, Math.min(FRAMES - 1, frame))
      if (f === want && shown === f) return
      if (f !== want) dir = f > want ? 1 : -1
      speed = speed * 0.5 + Math.abs(f - want) * 0.5
      want = f
      show()
      for (const [i, b] of ready) if (!keep(i) && i !== shown) { b.close(); ready.delete(i) }
      decode()
    },
    /** Off screen: hand the decoded pictures back, keep the small compressed ones. */
    rest() { awake = false; for (const b of ready.values()) b.close(); ready.clear() },
    wake() { if (!awake) { awake = true; decode(); load() } },
    destroy() { dead = true; stop.abort(); for (const b of ready.values()) b.close(); ready.clear() },
  }
}
