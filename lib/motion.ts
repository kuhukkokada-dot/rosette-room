'use client'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, useGSAP)
export { gsap, ScrollTrigger, useGSAP }

export const lenisRef: { current: Lenis | null } = { current: null }
export const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Flies a copy of the garment into the bag icon, folding it smaller as it goes. */
export function flyToBag(from: Element | null | undefined, src: string, filter?: string) {
  const bag = document.getElementById('bag-icon')
  if (!from || !bag || reduced()) return Promise.resolve()
  const a = from.getBoundingClientRect(), b = bag.getBoundingClientRect()
  const h = Math.min(a.height, 420)
  const el = document.createElement('img')
  el.src = src
  el.alt = ''
  Object.assign(el.style, { position: 'fixed', left: `${a.left + a.width / 2 - h / 2}px`, top: `${a.top + a.height / 2 - h / 2}px`, width: `${h}px`, height: `${h}px`, objectFit: 'contain', zIndex: '80', pointerEvents: 'none', filter: filter ?? '' })
  document.body.append(el)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2)
  return new Promise<void>((done) => {
    gsap.timeline({ onComplete: () => { el.remove(); done() } })
      .to(el, { y: -26, rotate: -5, scale: 0.94, duration: 0.22, ease: 'power2.out' })
      .to(el, { x: dx, duration: 0.62, ease: 'power1.in' }, '>')
      .to(el, { y: dy, duration: 0.62, ease: 'power2.inOut' }, '<')
      .to(el, { scale: 0.05, rotate: 16, duration: 0.62, ease: 'power2.in' }, '<')
      .to(el, { opacity: 0, duration: 0.1 }, '-=0.1')
      .fromTo(bag, { scale: 1 }, { keyframes: [{ scale: 1.3, rotate: -10 }, { scale: 0.92, rotate: 6 }, { scale: 1, rotate: 0 }], duration: 0.5, ease: 'power2.out' }, '-=0.08')
  })
}
