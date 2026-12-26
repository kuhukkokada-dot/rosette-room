'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { gsap, reduced, useGSAP } from '@/lib/motion'
import { Arcs, StarCrown } from '@/components/ui/Heaven'

let opened = false // the clouds part once per visit
const sky = (n: string) => `/images/heaven/${n}.webp`

/**
 * An altarpiece to an outfit. Guido Reni's two angels were painted looking up at the figure
 * between them; here they are looking at a very good top.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [first] = useState(() => !opened)
  useGSAP((_, safe) => {
    opened = true
    if (reduced()) return
    if (first) {
      // Waits for the opening film above to finish, so the clouds part as you arrive.
      gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: root.current, start: 'top 55%', once: true } })
        .from('.h-part-l', { scale: 1.95, duration: 2.3, ease: 'power3.inOut' }, 0)
        .from('.h-part-r', { scale: 1.95, duration: 2.3, ease: 'power3.inOut' }, 0)
        .from('.h-floor-in', { yPercent: 34, duration: 2.1 }, 0.25)
        .from('.h-outfit-in', { yPercent: 16, opacity: 0, duration: 1.7 }, 0.75)
        .from('.h-angel-l', { x: -140, y: 90, opacity: 0, duration: 1.7 }, 0.85)
        .from('.h-angel-r', { x: 140, y: 90, opacity: 0, duration: 1.7 }, 0.85)
        .from('.h-line', { yPercent: 55, opacity: 0, duration: 1.1, stagger: 0.14 }, 1.15)
        .from('.h-more', { opacity: 0, duration: 0.7, stagger: 0.12, ease: 'none' }, 1.75)
    }
    // Scrolling separates the painted layers, the pointer leans them.
    gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) => gsap.to(el, { yPercent: Number(el.dataset.rise), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } }))
    if (!matchMedia('(hover: hover)').matches) return
    const lean = gsap.utils.toArray<HTMLElement>('[data-lean]').map((el) => ({ d: Number(el.dataset.lean), x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3' }) }))
    const move = safe!((e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5
      lean.forEach((l) => { l.x(-nx * l.d); l.y(-ny * l.d * 0.6) })
    }) as (e: PointerEvent) => void
    const el = root.current!
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, { scope: root })

  return (
    <section ref={root} className="hero grain">
      <Arcs className="h-arcs" />
      <div className="h-bank h-bank-l" data-rise="-6"><div data-lean="16" className="size-full"><Image src={sky('cherubs-l')} alt="" width={900} height={1514} sizes="(min-width:768px) 36vw, 50vw" className="h-part-l size-full" preload /></div></div>
      <div className="h-bank h-bank-r" data-rise="-6"><div data-lean="16" className="size-full"><Image src={sky('cherubs-r')} alt="" width={900} height={1504} sizes="(min-width:768px) 36vw, 50vw" className="h-part-r size-full" preload /></div></div>

      <div className="h-outfit" data-rise="-10"><div data-lean="-14" className="size-full"><div className="h-outfit-in relative size-full">
        <StarCrown className="h-crown" />
        <Image src="/images/rack/slipper-skirt.png" alt="" width={900} height={552} sizes="30vw" className="lift absolute bottom-0 left-[7%] w-[86%] rotate-[-2deg]" preload />
        <Image src="/images/rack/cable-ballerina.png" alt="An off-shoulder white cable knit laced with pink ribbon, over a pink satin mini skirt" width={734} height={1000} sizes="(min-width:768px) 30vw, 60vw" className="absolute left-0 top-0 h-[76%] w-full rotate-[1deg] object-contain [filter:drop-shadow(0_3px_5px_rgb(134_61_85/.3))_drop-shadow(0_16px_22px_rgb(134_61_85/.28))]" preload quality={88} />
      </div></div></div>

      <div className="h-angel left-0" data-rise="-14"><div data-lean="30"><Image src={sky('angel-l')} alt="An angel from Guido Reni’s Immaculate Conception, gazing up at the outfit" width={760} height={1278} sizes="(min-width:768px) 26vw, 34vw" className="h-angel-l" preload /></div></div>
      <div className="h-angel right-0" data-rise="-14"><div data-lean="30"><Image src={sky('angel-r')} alt="" width={760} height={1316} sizes="(min-width:768px) 26vw, 34vw" className="h-angel-r" preload /></div></div>

      <div className="h-floor"><div data-lean="42"><Image src={sky('cloud-bank')} alt="" width={2200} height={599} sizes="(min-width:768px) 108vw, 230vw" className="h-floor-in" preload /></div></div>

      <div className="h-words">
        <h1><span className="h-line block">Dressed in a</span><span className="h-line block">little daydream.</span></h1>
        <p className="h-more mt-[1.6svh] font-text text-[1.3rem] leading-snug md:text-[1.45rem]">Romantic little things for your everyday wardrobe.</p>
        <Link href="/shop" className="h-more halo mt-[2.2svh]">Shop the collection</Link>
      </div>
    </section>
  )
}
