'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { looks, pick, type Look } from '@/lib/products'
import { gsap, reduced, ScrollTrigger, useGSAP } from '@/lib/motion'
import { Arcs } from '@/components/ui/Heaven'
import { LookDialog } from './Lookbook'

/** One look: a painted frame on the centre line, with its title running along beside it. */
function Scene({ look, onOpen, frame, low, className = '' }: { look: Look; onOpen: (l: Look) => void; frame: string; low?: boolean; className?: string }) {
  return (
    <button type="button" onClick={() => onOpen(look)} className={`look-tile group relative flex h-full shrink-0 gap-[calc(var(--u)*4)] text-left ${low ? 'items-end pb-[calc(var(--u)*9)]' : 'items-start pt-[calc(var(--u)*11)]'} ${className}`}>
      <span className={`story-frame shrink-0 ${frame}`}>
        <span className="look-img absolute inset-y-0 -inset-x-[9%]"><Image src={look.image} alt={pick(...look.pieces).map((p) => p.name).join(', ')} fill sizes="(min-width:768px) 60vw, 90vw" className="object-cover" /></span>
      </span>
      <span className={`block ${low ? 'pb-[calc(var(--u)*2)]' : 'pt-[calc(var(--u)*6)]'}`}>
        <span className="story-title block w-max max-w-[calc(var(--u)*78)] text-balance">{look.title}</span>
        <span className="mt-[calc(var(--u)*2.5)] block max-w-[19rem] text-lg leading-snug">{look.caption}</span>
        <span className="link mt-4 inline-block py-2">Shop {look.pieces.length} pieces</span>
      </span>
    </button>
  )
}

export function Story() {
  const [look, setLook] = useState<Look | null>(null)
  const [live, setLive] = useState(false)
  const root = useRef<HTMLElement>(null), view = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null)
  const [lace, pink, dressed, sweet] = looks

  // Wide screens turn vertical scrolling into a walk along the wall. Phones and reduced motion
  // keep the same wall as an ordinary strip to swipe.
  useEffect(() => {
    const mq = matchMedia('(min-width: 768px)')
    const on = () => setLive(mq.matches && !reduced())
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useGSAP(() => {
    if (!live) return
    const el = root.current!, v = view.current!, t = track.current!
    v.scrollLeft = 0
    const far = () => t.scrollWidth - v.clientWidth
    const size = () => { el.style.height = `${far() + v.clientHeight}px` }
    size()
    ScrollTrigger.addEventListener('refreshInit', size)
    const walk = gsap.to(t, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } })
    // The lily angel flies the length of the wall, faster than you walk.
    gsap.fromTo('.story-lily', { x: () => -innerWidth * 0.32, y: 40 }, { x: () => innerWidth * 1.05, y: -70, ease: 'none', scrollTrigger: { trigger: el, start: 'top 30%', end: 'bottom 80%', scrub: 0.6 } })
    gsap.utils.toArray<HTMLElement>('.look-img').forEach((i) => gsap.fromTo(i, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: i.parentElement, containerAnimation: walk, start: 'left right', end: 'right left', scrub: true } }))
    gsap.to('.story-bg', { xPercent: -8, scale: 1.12, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
    ScrollTrigger.refresh()
    // Tabbing to a look walks the wall to it.
    const focus = (e: FocusEvent) => {
      const b = e.target as HTMLElement
      if (!b.matches(':focus-visible')) return
      v.scrollLeft = 0
      const x = b.getBoundingClientRect().left - t.getBoundingClientRect().left
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + gsap.utils.clamp(0, far(), x - v.clientWidth * 0.12) })
    }
    t.addEventListener('focusin', focus)
    return () => { ScrollTrigger.removeEventListener('refreshInit', size); t.removeEventListener('focusin', focus); el.style.height = '' }
  }, { scope: root, dependencies: [live], revertOnUpdate: true })

  return (
    <section ref={root} className={`story ${live ? 'is-live' : ''}`} aria-labelledby="story-title">
      <div ref={view} className="story-view" data-lenis-prevent-horizontal tabIndex={live ? undefined : 0} role="group" aria-label="Lookbook wall">
        <div className={`story-bg ${live ? '' : '!hidden'}`}><Image src="/images/heaven/cloud-night.jpg" alt="" fill sizes="110vw" className="object-cover" /></div>
        <Arcs className={`-z-[1] text-blush/20 ${live ? '' : '!hidden'}`} />
        {live && <Image src="/images/heaven/lily-angel.webp" alt="" width={520} height={677} sizes="24vw" className="story-lily left-0 top-[24%] h-[52svh] w-auto" />}
        <div ref={track} className="story-track">
          <div className="flex h-full shrink-0 flex-col justify-center pr-[calc(var(--u)*16)]">
            <h2 id="story-title" className="story-title w-max max-w-[86vw] !text-[min(calc(var(--u)*17),17vw)]">Clothes with<br />a halo.</h2>
            <p className="mt-6 max-w-sm text-lg">Four little scenes from our lookbook. Keep going, and open any one to shop it.</p>
          </div>
          <Scene look={pink} onOpen={setLook} frame="niche h-[calc(var(--u)*76)] w-[calc(var(--u)*52)]" className="mr-[calc(var(--u)*14)]" />
          <Scene look={lace} onOpen={setLook} low frame="h-[calc(var(--u)*46)] w-[calc(var(--u)*66)]" className="mr-[calc(var(--u)*8)]" />
          <div className="flex h-full shrink-0 items-end gap-[calc(var(--u)*3)] pr-[calc(var(--u)*16)]">
            <Image src="/images/heaven/angel-rest.webp" alt="Abbott Thayer’s seated winged figure, eyes closed" width={533} height={790} sizes="60vh" className="h-[calc(var(--u)*80)] w-auto max-w-none" />
            <p className="mb-[calc(var(--u)*58)] max-w-[15rem] font-hand text-[2rem] leading-[1.05] text-blush">full wardrobe, two wings, still nothing to wear</p>
          </div>
          <Scene look={dressed} onOpen={setLook} frame="rounded-full size-[calc(var(--u)*62)]" className="mr-[calc(var(--u)*10)]" />
          <Scene look={sweet} onOpen={setLook} low frame="niche h-[calc(var(--u)*70)] w-[calc(var(--u)*50)]" className="mr-[calc(var(--u)*14)]" />
          <div className="flex h-full shrink-0 flex-col items-start justify-center gap-8 pr-[4vw]">
            <p className="story-title">There are<br />eight more.</p>
            <Link href="/lookbook" className="halo halo-night">Open the full lookbook</Link>
          </div>
        </div>
      </div>
      <LookDialog look={look} onClose={() => setLook(null)} />
    </section>
  )
}
