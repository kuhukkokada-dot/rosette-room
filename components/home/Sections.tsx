'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'
import { pick, products } from '@/lib/products'
import { gsap, reduced, useGSAP } from '@/lib/motion'
import { ProductCard } from '@/components/shop/ProductCard'
import { Ornament, Trim } from '@/components/ui/Ornament'
import { Garment } from '@/components/ui/Garment'

export function NewArrivals() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (reduced()) return
    // Pieces drop in as though they were just hung up.
    gsap.from('.arrival', { rotate: (i) => (i % 2 ? 4 : -4), y: 46, opacity: 0, transformOrigin: '50% 0%', duration: 1.3, stagger: 0.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.arrivals', start: 'top 82%' } })
  }, { scope: root })
  const list = pick('sugarplum-quilted-jacket', 'rehearsal-wrap-top', 'blush-lounge-pants', 'pirouette-off-shoulder-top', 'big-bow-cami')
  return (
    <section ref={root} className="relative isolate overflow-clip">
      <Ornament kind="spray" sway className="-left-[7vw] bottom-[-4rem] w-[clamp(13rem,25vw,24rem)]" />
      <Ornament kind="spray" className="-right-[6vw] -top-10 w-[clamp(11rem,20vw,20rem)] rotate-180" />
      <div className="wrap py-20 sm:py-28">
      <div className="arrivals grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
        <div className="flex flex-col justify-end pb-6 col-span-2 lg:pb-10 lg:pr-16">
          <h2 className="text-[clamp(2.7rem,6vw,5.2rem)] text-cherry">New arrivals, still on tissue paper.</h2>
          <p className="mt-5 max-w-md prose-old">Quilted cotton, ribbon sashes and the softest pants we have made. Small runs, so sizes do go.</p>
          <Link href="/shop?sort=newest" className="link mt-5 self-start py-2 text-cherry">Shop all new arrivals</Link>
        </div>
        {list.slice(0, 2).map((p) => <div key={p.slug} className="arrival"><ProductCard p={p} /></div>)}
        {[...list.slice(2), ...pick('satin-rosette-bow')].map((p) => <div key={p.slug} className="arrival"><ProductCard p={p} /></div>)}
      </div>
      </div>
    </section>
  )
}

const cats = [
  ['tops', 'Tops', 'pirouette-off-shoulder-top', 4], ['skirts', 'Skirts', 'ballet-slipper-mini-skirt', 3], ['knitwear', 'Knitwear', 'love-letter-knit', 2],
  ['outerwear', 'Outerwear', 'pretty-in-pink-puffer', 3], ['lounge', 'Lounge', 'blush-lounge-pants', 2], ['accessories', 'Accessories', 'satin-rosette-bow', 4],
] as const

/** Six side chapels, each with a different piece floating in it. */
export function Categories() {
  return (
    <section className="relative overflow-hidden isolate bg-cream pb-24 sm:pb-32" aria-labelledby="cats">
      <Trim kind="lace" className="mb-10 -scale-y-100" />
      <Ornament kind="column" className="-left-[2vw] top-24 w-[clamp(9rem,23vw,24rem)] max-md:-left-20" />
      <Ornament kind="column" className="-right-[2vw] top-24 w-[clamp(9rem,23vw,24rem)] -scale-x-100 max-md:-right-20" />
      <div className="wrap relative">
        <Ornament kind="doves" sizes="20rem" className="!static mx-auto mb-4 w-52 sm:w-64" />
        <h2 id="cats" className="mx-auto max-w-4xl text-center text-[clamp(2.7rem,6.4vw,5.6rem)] text-cherry">What are you getting dressed for?</h2>
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-6 xl:gap-x-4">
          {cats.map(([id, label, slug, sky], i) => {
            const p = pick(slug)[0]
            return (
              <Link key={id} href={`/shop?category=${id}`} className={`cat group block text-center ${i % 2 ? 'xl:mt-16' : ''}`}>
                <span className="niche aspect-[3/5] md:max-xl:aspect-[4/5]">
                  <Image src={`/images/heaven/sky-${sky}.jpg`} alt="" fill sizes="(min-width:1280px) 16vw, (min-width:768px) 32vw, 48vw" className="object-cover transition-transform duration-[1.4s] ease-silk group-hover:scale-110" />
                  <span className="float absolute inset-x-[11%] inset-y-[16%]" style={{ animationDelay: `${-i * 1.3}s` }}><Garment p={p} sizes="(min-width:1280px) 14vw, 40vw" /></span>
                  <span className="absolute inset-2 rounded-[inherit] border border-cream/80" />
                </span>
                <span className="display display-i mt-4 block text-[clamp(1.7rem,2.6vw,2.3rem)] text-cherry">{label}</span>
                <span className="text-sm">{products.filter((q) => q.category === id).length} pieces</span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
