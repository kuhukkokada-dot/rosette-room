'use client'
import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/motion'
import { SatinBow } from './SatinBow'
import { colourAt, toneOf, type Tone } from './backdrop'

/** Particles are a fixed pool that gets reused, so nothing can ever pile up on the page. */
const POOL = 44
const GLITTER: Record<Tone, string[]> = {
  light: ['#e8aabf', '#d98ba5', '#dcb98a', '#f0c3d1', '#c9748f'],
  dark: ['#fff9f3', '#ffffff', '#f7d3de', '#f3e9b5', '#ebc4ce'],
  colour: ['#a85e78', '#fff9f3', '#c27b94', '#ffffff', '#863d55'],
}
const FIELD = 'input:not([type=radio],[type=checkbox],[type=submit],[type=button],[type=range]), textarea, [contenteditable=true]'
const PRODUCT = '.card-stage, .rk-item, .look-tile'
const PRESSABLE = 'a, button, summary, select, label, [role=button]'
type Mood = 'rest' | 'press' | 'product' | 'field' | 'off'

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (n: number, m: number) => Math.max(-m, Math.min(m, n))

export function BowCursor() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = root.current!
    const html = document.documentElement
    const q = <T extends Element = HTMLElement>(s: string) => host.querySelector<T & HTMLElement>(s)!
    const pearl = q('.bow-pearl'), bow = q('.bow'), hover = q('.bow-hover'), pop = q('.bow-pop'), tails = q('[data-bow-tails]')
    const bits = [...host.querySelectorAll<HTMLElement>('.bow-bit')]
    const canHover = matchMedia('(any-hover: hover) and (any-pointer: fine)')
    const still = matchMedia('(prefers-reduced-motion: reduce)')

    let mx = 0, my = 0 // the real pointer
    let x = 0, y = 0, rot = 0, spin = 0, skew = 0, sway = 0, swayV = 0 // the bow
    let frame = 0, last = 0, shown = false, sampledAt = 0
    let tone: Tone = 'light', pending: Tone | null = null, mood: Mood = 'rest'
    let travelled = 0, gap = 14, next = 0
    let modal: Element | null = null

    // ---- Sparkles ----------------------------------------------------------
    // Each one is a single compositor animation: no per-frame work, and it ends invisible.
    const sparkle = (px: number, py: number, burst?: number) => {
      const el = bits[next]
      next = (next + 1) % POOL
      const r = Math.random(), bright = Math.random() < 0.1
      const kind = r < 0.36 || bright ? 'star' : r < 0.8 ? 'glitter' : 'dot'
      const size = kind === 'star' ? rand(8, 12.5) + (bright ? 5 : 0) : kind === 'dot' ? rand(3.5, 5.5) : rand(2, 3.4)
      const colours = GLITTER[tone]
      el.dataset.kind = kind
      el.style.width = el.style.height = `${size}px`
      el.style.color = colours[Math.floor(Math.random() * colours.length)]
      const far = burst === undefined ? 0 : rand(20, 38)
      const dx = burst === undefined ? rand(-7, 7) : Math.cos(burst) * far
      const dy = burst === undefined ? rand(5, 17) : Math.sin(burst) * far + 5
      const turn = rand(-50, 50), top = bright ? 1 : rand(0.75, 1)
      const at = (k: number, s: number) => `translate3d(${px + dx * k - size / 2}px, ${py + dy * k - size / 2}px, 0) rotate(${turn * k}deg) scale(${s})`
      el.getAnimations().forEach((a) => a.cancel())
      el.animate([
        { transform: at(0, 0.2), opacity: 0 },
        { transform: at(0.3, 1), opacity: top, offset: 0.18 },
        { transform: at(0.6, 0.62), opacity: top * (kind === 'star' ? 0.4 : 0.7), offset: 0.5 }, // the twinkle
        { transform: at(0.75, 0.74), opacity: top * 0.75, offset: 0.64 },
        { transform: at(1, 0), opacity: 0 },
      ], { duration: burst === undefined ? rand(560, 1100) : rand(420, 720), easing: 'cubic-bezier(.2,.6,.4,1)' })
    }
    const puff = (n: number) => { const o = Math.random() * 6; for (let i = 0; i < n; i++) sparkle(x, y, o + (i / n) * Math.PI * 2 + rand(-0.2, 0.2)) }

    // ---- What is underneath ------------------------------------------------
    const setMood = (m: Mood) => {
      if (m === mood) return
      mood = host.dataset.mood = m
      const calm = still.matches
      const scale = m === 'press' ? 1.17 : m === 'product' ? 1.06 : m === 'field' ? 0.7 : m === 'off' ? 0.86 : 1
      gsap.to(hover, { scale, rotation: m === 'press' && !calm ? -9 : 0, x: m === 'field' ? 6 : 0, y: m === 'field' ? 8 : 0, opacity: m === 'off' ? 0.55 : 1, duration: calm ? 0 : 0.6, ease: m === 'press' ? 'back.out(3)' : 'power3.out', overwrite: true })
      if (m === 'press' && shown && !calm) puff(4)
    }
    const look = () => {
      sampledAt = performance.now()
      const stack = document.elementsFromPoint(mx, my)
      const el = stack[0]
      if (!el) return
      // A modal dialog is drawn above everything, so lift the bow over it when one opens.
      const open = document.querySelector('dialog[open]')
      if (open !== modal) { modal = open; raise() }
      const press = el.closest(PRESSABLE)
      setMood(el.closest(FIELD) ? 'field' : press?.matches(':disabled') ? 'off' : el.closest(PRODUCT) ? 'product' : press ? 'press' : 'rest')
      const t = toneOf(colourAt(stack, mx, my), tone)
      // Two matching looks in a row before re-dyeing, so crossing a hairline doesn't blink.
      if (t === tone) pending = null
      else if (pending === t) { tone = t; pending = null; host.dataset.tone = t }
      else { pending = t; setTimeout(() => shown && pending && look(), 50) }
    }
    const raise = () => {
      if (!host.showPopover) return
      if (host.matches(':popover-open')) host.hidePopover()
      host.showPopover()
    }

    // ---- Movement ----------------------------------------------------------
    const draw = () => {
      pearl.style.transform = `translate3d(${mx}px, ${my}px, 0)`
      bow.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot.toFixed(2)}deg) skewX(${skew.toFixed(2)}deg)`
      tails.style.transform = `rotate(${sway.toFixed(2)}deg)`
    }
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
      last = now
      const k = 1 - Math.exp(-dt * 21)
      const ox = x, oy = y
      x += (mx - x) * k
      y += (my - y) * k
      const vx = (x - ox) / dt, vy = (y - oy) / dt
      // Lean into the movement, then let a soft spring bring it back to rest.
      const lean = clamp(vx * 0.014 + (vx < 0 ? -1 : 1) * Math.min(Math.abs(vx) * 0.01, 1) * vy * 0.004, 17)
      const n = Math.ceil(dt / 0.009), h = dt / n
      for (let i = 0; i < n; i++) {
        spin += ((lean - rot) * 150 - spin * 15) * h
        rot += spin * h
        swayV += ((clamp(vx * 0.02, 20) - sway) * 95 - swayV * 9) * h
        sway += swayV * h
      }
      skew += (clamp(-vx * 0.005, 7) - skew) * k
      draw()

      const d = Math.hypot(x - ox, y - oy)
      travelled += d
      for (let i = 0; travelled > gap && i < 3; i++) {
        travelled -= gap
        const f = Math.random()
        sparkle(ox + (x - ox) * f + rand(-7, 7) + 10, oy + (y - oy) * f + rand(-5, 9) + 13)
        gap = rand(10, 21)
      }
      if (travelled > 60) travelled = 0
      if (now - sampledAt > 80) look()
      // Fully settled: stop the loop. The idle float is a CSS animation and needs no script.
      const resting = Math.hypot(mx - x, my - y) < 0.1 && Math.abs(rot) + Math.abs(sway) + Math.abs(skew) < 0.06 && Math.abs(spin) + Math.abs(swayV) < 0.4
      frame = resting ? 0 : requestAnimationFrame(step)
    }
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) } }

    // ---- Events ------------------------------------------------------------
    const show = () => {
      shown = true
      x = mx; y = my
      raise()
      html.classList.add('bow-on')
      host.dataset.on = 'true'
      draw()
      look()
    }
    const hide = () => {
      if (!shown) return
      shown = false
      cancelAnimationFrame(frame)
      frame = rot = spin = skew = sway = swayV = 0
      html.classList.remove('bow-on')
      delete host.dataset.on
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return hide() // a finger on a touchscreen laptop
      mx = e.clientX; my = e.clientY
      if (!shown) return show()
      if (still.matches) { x = mx; y = my; draw(); if (performance.now() - sampledAt > 80) look() } else wake()
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return hide()
      mx = e.clientX; my = e.clientY
      if (!shown) show()
      if (still.matches) return
      wake()
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(pop, { scaleX: 1.34, scaleY: 1.12, duration: 0.09, ease: 'power2.out' })
        .to(pop, { scaleX: 1.02, scaleY: 1.26, duration: 0.09, ease: 'power1.inOut' })
        .to(pop, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.42)' })
      puff(10)
    }
    const over = () => { if (shown) look() }
    const out = (e: PointerEvent) => { if (!e.relatedTarget) hide() }
    // The page can also change under a still mouse: scrolling, the bag sliding in, the rail turning.
    const timer = setInterval(() => { if (shown && !document.hidden) look() }, 280)

    let live: AbortController | null = null
    const arm = () => {
      live?.abort(); live = null
      hide()
      if (!canHover.matches) return
      live = new AbortController()
      const o = { signal: live.signal, passive: true, capture: true }
      window.addEventListener('pointermove', move, o)
      window.addEventListener('pointerdown', down, o)
      window.addEventListener('pointerover', over, o)
      document.addEventListener('pointerout', out, o)
      window.addEventListener('dragstart', hide, o) // the system draws its own cursor while dragging a link
      window.addEventListener('blur', hide, o)
    }
    arm()
    canHover.addEventListener('change', arm)
    return () => {
      canHover.removeEventListener('change', arm)
      live?.abort()
      clearInterval(timer)
      hide()
      gsap.killTweensOf([hover, pop])
      bits.forEach((b) => b.getAnimations().forEach((a) => a.cancel()))
    }
  }, [])

  return (
    <div ref={root} className="bow-cursor" popover="manual" aria-hidden="true" data-tone="light" data-mood="rest">
      {Array.from({ length: POOL }, (_, i) => <i key={i} className="bow-bit" />)}
      <div className="bow"><div className="bow-idle"><div className="bow-float"><div className="bow-hover"><div className="bow-pop"><SatinBow /></div></div></div></div></div>
      <span className="bow-pearl" />
    </div>
  )
}
