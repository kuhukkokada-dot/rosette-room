'use client'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { createFilm, FRAMES } from '@/lib/film'
import { gsap, lenisRef, reduced, ScrollTrigger, useGSAP } from '@/lib/motion'
import { intro } from './seen'

/** The opening film. It sits above the whole site, on the home route only. */
export function TeaParty() {
  return usePathname() === '/' ? <Film /> : null
}

// Lengths in screens of scrolling. The CSS uses the same numbers for the section's height.
const FILM = 4.4, REST = 0.5, EXIT = 1

function Film() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), thread = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)

  useGSAP(() => {
    if (reduced()) return
    const el = root.current!, cv = canvas.current!
    const small = Math.min(innerWidth, innerHeight) < 600
    if (small) { cv.width = 854; cv.height = 480 }
    const film = createFilm(cv, (i) => `/film/${small ? 's' : 'l'}/${String(i).padStart(3, '0')}.webp`, {
      first: () => { cv.style.visibility = 'visible' },
      progress: (p) => { if (thread.current) thread.current.style.transform = `scaleX(${Math.min(1, p * 1.6)})`; if (p > 0.62) setReady(true) },
    })
    const head = { frame: 0 }
    // One timeline owns everything, so nothing can drift out of step with the scroll.
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.35, onLeave: () => { intro.seen = true } },
    })
      .to(head, { frame: FRAMES - 1, duration: FILM, onUpdate: () => film.seek(Math.round(head.frame)) }, 0)
      .to('.film-hint', { autoAlpha: 0, duration: 0.18 }, 0.04)
      .to('.film-mist-a', { xPercent: -5, duration: REST + EXIT + 0.4 }, FILM - 0.4)
      .to('.film-mist-b', { xPercent: 5, duration: REST + EXIT + 0.4 }, FILM - 0.4)
      .to('.film-top', { autoAlpha: 0, duration: REST }, FILM)
      // The camera drifts up more slowly than the page, then the garden thins into cloud.
      .to('.film-scene', { yPercent: 22, duration: EXIT }, FILM + REST)
      .to('.film-scene', { opacity: 0.12, duration: EXIT * 0.6, ease: 'power1.in' }, FILM + REST + EXIT * 0.3)
      .to('.film-mist', { opacity: 0, duration: EXIT * 0.36, ease: 'power1.inOut' }, FILM + REST + EXIT * 0.64)

    const near = new IntersectionObserver(([e]) => (e.isIntersecting ? (film.wake(), film.seek(Math.round(head.frame))) : film.rest()), { rootMargin: '60% 0px' })
    near.observe(el)
    if (process.env.NODE_ENV !== 'production') Object.assign(window, { __film: film })
    ScrollTrigger.refresh()
    return () => { near.disconnect(); film.destroy() }
  }, { scope: root })

  const skip = () => {
    intro.seen = true
    const y = root.current!.offsetTop + root.current!.offsetHeight
    if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 2.4, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2) })
    else window.scrollTo(0, y)
  }

  return (
    <section ref={root} className="film" aria-label="Opening film">
      <div className="film-stage">
        <div className="film-scene">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/film/haze.webp" alt="" className="film-haze" />
          <div className="film-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/film/poster.webp" width={1280} height={720} fetchPriority="high" alt="A tea party laid out in front of a fairytale castle. A small bunny sits at the left end of the table, then runs the length of it as you scroll." />
            <canvas ref={canvas} width={1280} height={720} aria-hidden="true" />
          </div>
        </div>
        <p className="film-top display left-5 sm:left-8" aria-hidden="true">ROSETTE ROOM</p>
        <button type="button" onClick={skip} className="film-top film-skip right-3 sm:right-6">Skip to the shop</button>
        <p className="film-hint"><span>{ready ? 'Scroll to follow the bunny' : 'Setting the table'}</span><i ref={thread} style={{ opacity: ready ? 0 : 1 }} /></p>
      </div>
      <div className="film-mist" aria-hidden="true">
        <Image src="/images/heaven/cloud-bank.webp" alt="" width={2200} height={599} sizes="(min-width:768px) 125vw, 280vw" className="film-mist-a" />
        <Image src="/images/heaven/cloud-bank.webp" alt="" width={2200} height={599} sizes="(min-width:768px) 125vw, 280vw" className="film-mist-b" />
      </div>
    </section>
  )
}
