'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { priceOf, type Outfit } from '@/lib/outfits'
import { spreads } from '@/lib/spreads'
import { inr } from '@/lib/store'
import { gsap, reduced, useGSAP } from '@/lib/motion'
import { Plate } from './Plate'
import { SpreadView } from './SpreadView'

const LADY = '/images/lookbook/pearl-lady.png'
const spark = 'M0-10C1-2.500 2.500-1 10 0 2.500 1 1 2.500 0 10-1 2.500-2.500 1-10 0-2.500-1-1-2.500 0-10Z'
// Around the necklace, in the painting's own pixels.
const sparks = [[1050, 452, 1.7], [1086, 536, 1.2], [1150, 584, 2], [1252, 470, 1.5], [1262, 528, 1.1], [1196, 372, 1.6], [1018, 500, 1]]

/** Garments settle, then the pen draws each arrow and writes its label. */
function arrive(el: Element, dir: number) {
  const tl = gsap.timeline()
  tl.set(el, { visibility: 'visible' }, 0)
  const items = el.querySelectorAll('.sp-item')
  tl.fromTo(el.querySelectorAll('.sp-garment'), { x: dir * 190, rotation: dir * 7, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 1.05, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity' }, 0)
  items.forEach((it, i) => {
    const at = 0.62 + i * 0.42
    tl.fromTo(it.querySelectorAll('.sp-line'), { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, duration: 0.62, ease: 'power1.inOut' }, at)
      .fromTo(it.querySelectorAll('.sp-head'), { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.2, ease: 'none' }, at + 0.58)
      .fromTo(it.querySelectorAll('.sp-write'), { clipPath: 'inset(-20% 100% -20% -4%)' }, { clipPath: 'inset(-20% -6% -20% -4%)', duration: 0.5, stagger: 0.32, ease: 'power1.inOut' }, at + 0.12)
  })
  return tl
}

export function Exhibition() {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null)
  const gasp = useRef<gsap.core.Timeline | null>(null), turn = useRef<gsap.core.Timeline | null>(null)
  const now = useRef(0), calm = useRef(0)
  const [at, setAt] = useState(0)
  const [wanted, setWanted] = useState(false)
  const [open, setOpen] = useState<{ outfit: Outfit; tile: HTMLElement } | null>(null)
  const { outfit } = spreads[at]

  const { contextSafe } = useGSAP(() => {
    if (reduced()) return
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.ex-word > span', { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.1 }, 0.1)
      .fromTo('.ex-script', { clipPath: 'inset(-40% 100% -60% -5%)' }, { clipPath: 'inset(-40% -8% -60% -5%)', duration: 1.5, ease: 'power2.inOut', clearProps: 'clipPath' }, 0.45)
      .from('.ex-branch', { opacity: 0, y: -40, duration: 1.8, stagger: 0.15 }, 0.2)
      .from('.ex-hills', { opacity: 0, y: 50, duration: 1.8 }, 0.2)
      .from('.ex-lady-in', { opacity: 0, x: 110, duration: 1.6 }, 0.35)
      .from('.ex-bar', { opacity: 0, y: 24, duration: 0.9, clearProps: 'transform,opacity' }, 1.1)
    turn.current = arrive(stage.current!.children[0], 0.5).delay(0.75)
    gsap.set(stage.current!.children[0].querySelectorAll('.sp-garment, .sp-line, .sp-head'), { opacity: 0 })
    gsap.set(stage.current!.children[0].querySelectorAll('.sp-write'), { clipPath: 'inset(-20% 100% -20% -4%)' })
    gsap.to('.ex-cloud', { xPercent: 2.5, duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1 })

    // One small gasp: she lifts, her fingers close on the necklace, and it catches the light.
    gasp.current = gsap.timeline({ paused: true })
      .to('.ex-lady-all', { y: -7, rotate: -0.55, duration: 0.2, ease: 'power2.out' }, 0)
      .to('.ex-lady-all', { y: 0, rotate: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' }, 0.2)
      .to('.ex-clutch', { keyframes: [{ y: 4, x: -2, scale: 1.012 }, { y: -2, x: 1, scale: 1 }, { y: 3, x: -1, scale: 1.008 }, { y: 0, x: 0, scale: 1 }], duration: 0.85, ease: 'sine.inOut' }, 0.05)
      .fromTo('.ex-spark', { scale: 0, rotate: -30, opacity: 1 }, { scale: 1, rotate: 20, duration: 0.32, stagger: 0.07, ease: 'back.out(2)', transformOrigin: '50% 50%' }, 0.12)
      .to('.ex-spark', { scale: 0, rotate: 60, opacity: 0, duration: 0.5, stagger: 0.07, ease: 'power1.in' }, 0.5)
  }, { scope: root })

  /** Moving between a garment and its label should not make her gasp twice. */
  const look = (on: boolean) => {
    clearTimeout(calm.current)
    if (on) { if (!wanted) gasp.current?.restart(); setWanted(true) } else calm.current = window.setTimeout(() => setWanted(false), 220)
  }

  const go = contextSafe((dir: number) => {
    const all = [...stage.current!.children] as HTMLElement[], n = all.length
    const from = now.current, to = (from + dir + n) % n
    now.current = to
    setAt(to)
    turn.current?.progress(1).kill()
    all.forEach((el, i) => { if (i !== from) gsap.set(el, { visibility: 'hidden' }) })
    if (reduced()) { gsap.set(all[from], { visibility: 'hidden' }); gsap.set(all[to], { visibility: 'visible' }); return }
    const old = all[from]
    turn.current = gsap.timeline()
      .to(old.querySelectorAll('.sp-write'), { clipPath: 'inset(-20% -6% -20% 106%)', duration: 0.26, ease: 'power1.in' }, 0)
      .to(old.querySelectorAll('.sp-line, .sp-head'), { opacity: 0, duration: 0.22 }, 0)
      .to(old.querySelectorAll('.sp-garment'), { x: -dir * 210, rotation: -dir * 7, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power2.in' }, 0)
      .set(old, { visibility: 'hidden' }, 0.62)
      .add(arrive(all[to], dir), 0.4)
    // She notices the new one, then composes herself.
    clearTimeout(calm.current)
    gsap.delayedCall(0.75, () => { if (now.current === to) { gasp.current?.restart(); setWanted(true); calm.current = window.setTimeout(() => setWanted(false), 1900) } })
  })
  const goRef = useRef(go)
  useEffect(() => { goRef.current = go })

  // Swipe, drag, sideways trackpad and arrow keys all turn the page.
  useEffect(() => {
    const el = stage.current!
    let x0 = 0, y0 = 0, dx = 0, id = -1, dragging = false, sum = 0, quiet = 0, spent = false
    const settle = () => gsap.to(el, { x: 0, duration: 0.5, ease: 'power3.out', overwrite: true })
    const down = (e: PointerEvent) => { if (e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; dragging = false }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      dx = e.clientX - x0
      if (!dragging && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - y0)) { dragging = true; el.setPointerCapture(id) }
      if (dragging && !reduced()) gsap.set(el, { x: dx * 0.35 })
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      if (!dragging) return
      settle()
      if (e.type === 'pointerup' && Math.abs(dx) > 48) goRef.current(dx < 0 ? 1 : -1)
      setTimeout(() => { dragging = false })
    }
    const click = (e: MouseEvent) => { if (dragging) { e.preventDefault(); e.stopPropagation() } }
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      clearTimeout(quiet)
      quiet = window.setTimeout(() => { sum = 0; spent = false }, 140) // one flick, one page
      if (spent) return
      sum += e.deltaX
      if (Math.abs(sum) > 45) { spent = true; goRef.current(sum > 0 ? 1 : -1) }
    }
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || document.querySelector('dialog[open], [data-open="true"]') || (e.target as Element).closest?.('input, textarea, select')) return
      goRef.current(e.key === 'ArrowRight' ? 1 : -1)
    }
    const host = root.current!
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    host.addEventListener('wheel', wheel, { passive: false })
    addEventListener('keydown', key)
    return () => {
      clearTimeout(quiet); clearTimeout(calm.current)
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
      host.removeEventListener('wheel', wheel); removeEventListener('keydown', key)
    }
  }, [])

  return (
    <section ref={root} className="ex" aria-labelledby="ex-title">
      <Image src="/images/lookbook/cloud-antique.webp" alt="" width={1600} height={436} sizes="110vw" className="ex-cloud ex-cloud-a" />
      <Image src="/images/lookbook/branch-l.webp" alt="" width={482} height={376} sizes="34vw" className="ex-branch left-0" />
      <Image src="/images/lookbook/branch-r.webp" alt="" width={482} height={376} sizes="34vw" className="ex-branch right-0" />
      <h1 id="ex-title" className="ex-head">
        <span className="ex-line">{'OUTFITS THAT MAKE YOU'.split(' ').map((w, i) => <span key={i} className="ex-word"><span>{w}</span>{' '}</span>)}</span>
        <span className="ex-script">Clutch Your Pearls</span>
      </h1>

      <div className="ex-stage">
        <Image src="/images/lookbook/hills.webp" alt="" width={1382} height={409} sizes="(min-width:1024px) 100vw, 170vw" className="ex-hills" />
        <div className="ex-lady">
          <div className="ex-lady-in"><div className="ex-lady-all">
            <Image src={LADY} alt="A Renaissance lady in cream silk and pink ribbon, mouth open, reaching for the outfit with one hand and clutching her pearls with the other" width={1536} height={1024} sizes="(min-width:1024px) 50vw, 100vw" preload />
            <Image src={LADY} alt="" width={1536} height={1024} sizes="(min-width:1024px) 50vw, 100vw" className="ex-clutch" />
            <svg aria-hidden="true" viewBox="0 0 1536 1024" className="absolute inset-0 size-full overflow-visible" fill="#fffdf4" stroke="#c9a868" strokeWidth=".5">
              {sparks.map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s * 1.7})`}><path className="ex-spark" d={spark} /></g>)}
            </svg>
          </div></div>
          <p className="ex-gasp" data-on={wanted && !open} aria-hidden="true">Mon Dieu! <span>I must have it!</span></p>
        </div>

        <div className="ex-table" role="group" aria-roledescription="carousel" aria-label="Complete outfits">
          <div ref={stage} className="ex-spreads">
            {spreads.map((s, i) => <SpreadView key={s.outfit.id} spread={s} first={i === 0} active={i === at} onLook={look} />)}
          </div>
          <div className="ex-bar">
            <div className="ex-turn">
              <button type="button" aria-label="Previous outfit" onClick={() => go(-1)}><ChevronLeft strokeWidth={1.2} /></button>
              <p aria-live="polite"><span className="ex-name">{outfit.name}</span><span className="sr-only">, outfit {at + 1} of {spreads.length}</span></p>
              <button type="button" aria-label="Next outfit" onClick={() => go(1)}><ChevronRight strokeWidth={1.2} /></button>
            </div>
            <button type="button" className="btn ex-shop" onClick={() => { turn.current?.progress(1); setOpen({ outfit, tile: stage.current!.children[at] as HTMLElement }) }} onPointerEnter={(e) => e.pointerType === 'mouse' && look(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && look(false)}>
              <span>SHOP THIS ENTIRE LOOK</span><span className="ex-sum">{inr(priceOf(outfit))}</span>
            </button>
          </div>
        </div>
      </div>
      <Plate outfit={open?.outfit ?? null} tile={open?.tile ?? null} onClose={() => { setOpen(null); setWanted(false) }} />
    </section>
  )
}
