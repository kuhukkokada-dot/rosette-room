'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { pick, type Product } from '@/lib/products'
import { inr } from '@/lib/store'
import { gsap, reduced } from '@/lib/motion'
import { Bow } from '@/components/ui/Bow'
import { Arcs } from '@/components/ui/Heaven'
import { ClothingItem, type Hang } from './ClothingItem'
import { SwingTag } from './SwingTag'

const RAIL: [slug: string, hang: Hang][] = [
  ['ribbon-detail-corset', { drop: 86, arm: 142, size: 0.98 }],
  ['love-letter-knit', { drop: 108, arm: 112, size: 0.98, loops: [92, 122] }],
  ['sugar-dot-baby-tee', { drop: 70, arm: 92, size: 0.96 }],
  ['sweetheart-ribbon-top', { drop: 66, arm: 92 }],
  ['milkmaid-ruffle-top', { drop: 72, arm: 96, size: 0.92 }],
  ['pirouette-off-shoulder-top', { drop: 108, arm: 112, size: 1.02, loops: [88, 122] }],
  ['rosette-lace-blouse', { drop: 72, arm: 98, size: 0.98 }],
  ['first-snow-knit', { drop: 70, arm: 106, size: 0.96, shift: 14 }],
  ['velvet-keepsake-top', { drop: 70, arm: 112, size: 0.96 }],
  ['ballerina-cable-top', { drop: 108, arm: 116, size: 0.94, loops: [96, 128] }],
  ['petit-fleur-layered-tee', { drop: 72, arm: 104, size: 0.98 }],
  ['rehearsal-wrap-top', { drop: 62, arm: 92, size: 0.92 }],
]
const items: { p: Product; hang: Hang }[] = RAIL.map(([s, hang]) => ({ p: pick(s)[0], hang }))
const N = items.length
const mod = (n: number, m: number) => ((n % m) + m) % m
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))

type Geo = { W: number; unit: number; cx: number; gapL: number; gapR: number; packL: number; packR: number; step: number; angle: number; mobile: boolean }
function measure(W: number, stage: number): Geo {
  const mobile = W < 900
  const unit = mobile ? Math.min((W * 0.74) / 420, (stage - 110) / 520) : clamp((stage - 150) / 545, 0.72, 1.12)
  const g = 415 * unit
  const cx = mobile ? W / 2 : W * 0.4
  const gapL = g * 0.5 + (mobile ? 46 * unit : 78)
  const gapR = mobile ? gapL : g * 0.5 + 330 + 92
  // Pack the rest tightly, but always far enough to run off both ends so the loop never shows.
  const packL = Math.max(mobile ? 44 : 66, (cx + 110 - gapL) / 4.4)
  const packR = Math.max(mobile ? 44 : 66, (W - cx + 110 - gapR) / 4.4)
  return { W, unit, cx, gapL, gapR, packL, packR, step: mobile ? W * 0.5 : 230, angle: 64, mobile }
}

export function Rack() {
  const stage = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLButtonElement | null)[]>([])
  const swings = useRef<(HTMLSpanElement | null)[]>([])
  const parts = useRef<{ photo: HTMLElement; shadow: HTMLElement }[]>([])
  const hover = useRef<number | null>(null)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [active, setActive] = useState(0)
  const [moving, setMoving] = useState(false)
  const [touched, setTouched] = useState(false)
  const [colours, setColours] = useState<Record<string, number>>({})
  const s = useRef({ pos: 0, target: 0, vel: 0, dragging: false, active: 0, moving: false, awake: true, visible: false,
    a: new Float32Array(N), av: new Float32Array(N), b: new Float32Array(N), hov: new Float32Array(N) })

  useLayoutEffect(() => {
    const el = stage.current!
    const ro = new ResizeObserver(() => { setGeo(measure(el.clientWidth, el.clientHeight)); s.current.awake = true })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const kick = useCallback((i: number, force = 90) => { if (!reduced()) { s.current.av[i] += force; s.current.awake = true } }, [])
  /** Bring garment i to the front by the shortest way round. */
  const select = useCallback((i: number) => {
    const st = s.current
    let d = mod(i - Math.round(st.target), N)
    if (d > N / 2) d -= N
    st.target = Math.round(st.target) + d
    if (d === 0) kick(i, 110)
    st.awake = true
    setTouched(true)
  }, [kick])
  const nudge = useCallback((dir: number) => { s.current.target = Math.round(s.current.target) + dir; s.current.awake = true; setTouched(true) }, [])
  const onHover = useCallback((i: number | null) => { if (!s.current.dragging) { hover.current = i; s.current.awake = true; if (i !== null) kick(i, 22) } }, [kick])

  // ---- Simulation -------------------------------------------------------
  useEffect(() => {
    if (!geo) return
    const st = s.current, calm = reduced()
    parts.current = els.current.map((el) => ({ photo: el!.querySelector<HTMLElement>('.rk-photo')!, shadow: el!.querySelector<HTMLElement>('.rk-shadow')! }))
    let last = performance.now(), slow = 0, seen = 0, lite = stage.current!.classList.contains('rk-lite')
    const frame = () => {
      const now = performance.now(), dt = Math.min(0.12, (now - last) / 1000)
      last = now
      if (!st.visible || !st.awake || dt === 0) return
      const before = st.pos
      if (!st.dragging) st.pos = calm ? st.target : st.pos + (st.target - st.pos) * (1 - Math.exp(-dt * 5.2))
      const v = (st.pos - before) / dt
      // If this device can't keep up while the rail is moving, shed the least visible layers.
      if (!lite && Math.abs(v) > 0.3 && dt < 0.11) {
        slow += dt; seen++
        if (seen === 45) { if (slow / seen > 0.0195) { lite = true; stage.current!.classList.add('rk-lite') } slow = seen = 0 }
      }
      const accel = clamp((v - st.vel) / dt, -260, 260)
      st.vel = v
      let energy = Math.abs(v) + Math.abs(st.target - st.pos)

      for (let i = 0; i < N; i++) {
        const el = els.current[i], sw = swings.current[i]
        if (!el || !sw) continue
        const d = mod(i - st.pos + N / 2, N) - N / 2
        const side = d < 0 ? -1 : 1, ad = Math.abs(d)
        const e0 = Math.min(1, ad), e = e0 * e0 * (3 - 2 * e0)
        const far = Math.max(0, ad - 1)
        const x = side < 0 ? -(e * geo.gapL + far * geo.packL) : e * geo.gapR + far * geo.packR
        const wantHover = hover.current === i ? 1 : 0
        st.hov[i] += (wantHover - st.hov[i]) * (1 - Math.exp(-dt * 11))
        const hv = st.hov[i]

        // Each hanger is a damped pendulum driven by the rail's speed and acceleration.
        // Slightly different lengths keep them from swinging in unison.
        if (!calm) {
          const k = 46 + ((i * 7) % 5) * 5
          const pull = clamp(v * 3.4 + accel * 0.07, -12, 12)
          // Fixed small steps keep the swing identical at 30, 60 or 120 frames a second.
          const steps = Math.ceil(dt / 0.009), h = dt / steps
          for (let n = 0; n < steps; n++) {
            st.av[i] += ((pull - st.a[i]) * k - st.av[i] * 2.9) * h
            st.a[i] += st.av[i] * h
          }
          st.b[i] += (st.a[i] - st.b[i]) * (1 - Math.exp(-dt * 7)) // the hem follows late
          energy += (Math.abs(st.av[i]) * 0.02 + Math.abs(st.a[i])) * 0.05 + Math.abs(wantHover - hv)
        }
        const turn = -side * e * (geo.angle - hv * 24) + st.av[i] * 0.035
        const scale = 1.1 - 0.14 * e + hv * (0.03 + 0.05 * e)
        el.style.transform = `translate3d(${(geo.cx + x).toFixed(2)}px,0,${(hv * 34).toFixed(2)}px) rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`
        const g = parts.current[i]
        if (g) { g.photo.style.opacity = (1 - e * (0.42 - hv * 0.3)).toFixed(2); g.shadow.style.visibility = ad > (lite ? 1.5 : 3.2) ? 'hidden' : 'inherit' }
        const off = geo.cx + x < -150 * geo.unit || geo.cx + x > geo.W + 150 * geo.unit
        el.style.visibility = off || ad > N / 2 - 0.35 ? 'hidden' : 'visible'
        sw.style.transform = `rotateZ(${st.a[i].toFixed(3)}deg) skewX(${((st.a[i] - st.b[i]) * 0.55).toFixed(3)}deg) rotateX(${(-hv * 3).toFixed(2)}deg)`
      }

      const front = mod(Math.round(st.pos), N)
      if (front !== st.active) { st.active = front; setActive(front) }
      const mv = Math.abs(st.target - st.pos) > 0.16 || st.dragging
      if (mv !== st.moving) { st.moving = mv; setMoving(mv) }
      if (energy < 0.006 && !st.dragging) { st.pos = st.target; st.awake = false }
    }
    st.awake = true
    gsap.ticker.add(frame)
    const io = new IntersectionObserver(([en]) => {
      const first = en.isIntersecting && !st.visible
      st.visible = en.isIntersecting; last = performance.now(); st.awake = true
      if (first && !calm) for (let i = 0; i < N; i++) st.av[i] += 35 + ((i * 37) % 30) // the rail settles as you arrive
    }, { threshold: 0.12 })
    io.observe(stage.current!)
    return () => { gsap.ticker.remove(frame); io.disconnect() }
  }, [geo])

  // ---- Pointer, touch and trackpad --------------------------------------
  useEffect(() => {
    const el = stage.current!
    if (!geo) return
    const st = s.current
    let id = -1, x0 = 0, p0 = 0, moved = false, trail: [number, number][] = [], hit: number | null = null
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest('[data-tag]')) return
      id = e.pointerId; x0 = e.clientX; p0 = st.pos; moved = false; trail = [[performance.now(), e.clientX]]
      const b = (e.target as Element).closest<HTMLElement>('[data-i]')
      hit = b ? Number(b.dataset.i) : null
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const dx = e.clientX - x0
      if (!moved && Math.abs(dx) > 6) { moved = true; st.dragging = true; hover.current = null; el.setPointerCapture(id); el.classList.add('is-dragging'); setTouched(true) }
      if (!moved) return
      st.pos = p0 - dx / geo.step
      st.target = st.pos; st.awake = true
      trail.push([performance.now(), e.clientX]); if (trail.length > 6) trail.shift()
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      el.classList.remove('is-dragging')
      if (moved) {
        const [t, x] = trail[0], dt = Math.max(16, performance.now() - t)
        st.dragging = false
        st.target = Math.round(st.pos - clamp(((e.clientX - x) / dt) * 190 / geo.step, -3, 3))
        st.awake = true
      } else if (hit !== null && e.type === 'pointerup') select(hit)
    }
    const wheel = (() => {
      let acc = 0, lock = 0
      return (e: WheelEvent) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
        e.preventDefault()
        const now = performance.now()
        if (now < lock) return
        acc += e.deltaX
        if (Math.abs(acc) > 50) { nudge(Math.sign(acc)); acc = 0; lock = now + 170 }
      }
    })()
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel)
    }
  }, [geo, nudge, select])

  const front = items[active].p
  const ci = colours[front.slug] ?? 0
  const garmentEl = () => els.current[active]?.querySelector('.rk-garment')
  const tag = <SwingTag key={front.slug} p={front} colour={ci} onColour={(i) => { setColours((c) => ({ ...c, [front.slug]: i })); kick(active, 90) }} from={garmentEl} />
  const arrow = 'grid size-13 place-items-center rounded-full border border-cherry text-cherry transition-colors hover:bg-cherry hover:text-cream'

  return (
    <section id="wardrobe" aria-labelledby="wardrobe-title" className="rk scroll-mt-16" style={{ '--stage': 'clamp(440px, min(76svh, 124vw), 760px)', '--rail': geo?.mobile ? '46px' : '64px' } as React.CSSProperties}>
      <div className="rk-sky" aria-hidden="true"><Arcs /></div>
      <div className="rk-clouds" aria-hidden="true"><Image src="/images/heaven/cloud-bank.webp" alt="" width={2200} height={599} sizes="(min-width:768px) 112vw, 280vw" /></div>
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pb-5 pt-12 sm:pt-14">
        <h2 id="wardrobe-title" className="text-[clamp(2.7rem,6.4vw,5.6rem)] text-cherry">Your little wardrobe.</h2>
        <p className="max-w-xs pb-2 font-text text-[1.3rem] leading-snug">Browse a collection of pieces made to be adored.</p>
      </div>

      <div className="relative">
        <div ref={stage} className="rk-stage" role="group" aria-roledescription="clothing rail" aria-label="Clothing rail. Drag, or use the left and right arrow keys."
          onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); nudge(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-1) } }}
          style={{ perspectiveOrigin: geo ? `${geo.cx}px 42%` : undefined }}>
          <div className="rk-world">
            {['6%', '94%'].map((left) => <div key={left} className="rk-bracket max-md:hidden" style={{ left }} />)}
            <div className="rk-rail" />
            {geo && items.map(({ p, hang }, i) => (
              <ClothingItem key={p.slug} image={p.image} name={p.name} price={inr(p.price)} width={p.w} height={p.h} hang={hang} unit={geo.unit} hangerPosition={i} active={i === active}
                filter={p.colours[colours[p.slug] ?? 0].filter} itemRef={(el) => { els.current[i] = el }} swingRef={(el) => { swings.current[i] = el }} onHover={onHover} onKeySelect={select} />
            ))}
          </div>
          {geo && !geo.mobile && (
            <div data-tag className="absolute z-10 w-[330px] cursor-auto select-text transition-opacity duration-300" style={{ left: geo.cx + 415 * geo.unit * 0.5 + 44, top: 'calc(var(--rail) - 4px)', opacity: moving ? 0 : 1, pointerEvents: moving ? 'none' : undefined }}>{tag}</div>
          )}
        </div>
        {geo?.mobile && <div className="wrap max-w-md transition-opacity duration-300" style={{ opacity: moving ? 0.35 : 1 }}>{tag}</div>}
      </div>

      <div className="wrap relative flex items-center justify-between gap-6 pb-12 pt-5 max-sm:pt-7">
        <p className={`flex items-center gap-3 font-hand text-[1.55rem] leading-none text-cherry transition-opacity duration-700 ${touched ? 'opacity-85' : ''}`}><Bow className="w-9 shrink-0" />{geo?.mobile ? 'swipe the rail, tap to choose' : 'drag the rail, or click any hanger'}</p>
        <div className="flex items-center gap-3">
          <button type="button" className={arrow} aria-label="Previous piece" onClick={() => nudge(-1)}><ArrowLeft strokeWidth={1.4} /></button>
          <button type="button" className={arrow} aria-label="Next piece" onClick={() => nudge(1)}><ArrowRight strokeWidth={1.4} /></button>
          <Link href="/shop" className="link ml-3 py-2 max-sm:hidden">See everything</Link>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{touched && !moving ? `${front.name}, ${inr(front.price)}` : ''}</p>
    </section>
  )
}
