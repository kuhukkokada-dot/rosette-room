'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { priceOf, wear, type Outfit } from '@/lib/outfits'
import { FREE_OVER, inr, SHIPPING, useStore } from '@/lib/store'
import { flyToBag, gsap, lenisRef, reduced } from '@/lib/motion'
import { SizePicker } from '@/components/shop/Pickers'
import { FlatLay } from './FlatLay'
import { Ornament } from '@/components/ui/Ornament'

/** The chosen outfit, opened like a colour plate in an old magazine. `tile` is where its garments fly from. */
export function Plate({ outfit, tile, onClose }: { outfit: Outfit | null; tile: HTMLElement | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (!outfit || d.open) return
    d.showModal()
    d.scrollTop = 0
    lenisRef.current?.stop()
    if (reduced() || !tile) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.plate-paper', { opacity: 0, scale: 0.94, duration: 0.6 }, 0)
      d.querySelectorAll<HTMLElement>('[data-piece]').forEach((el, i) => {
        const from = tile.querySelector<HTMLElement>(`[data-piece="${el.dataset.piece}"]`)
        if (!from) return
        const a = from.getBoundingClientRect(), b = el.getBoundingClientRect()
        tl.from(el, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: from.offsetWidth / el.offsetWidth, duration: 0.95, ease: 'power3.inOut', clearProps: 'transform' }, i * 0.07)
      })
      tl.from('.plate-row', { opacity: 0, y: 18, duration: 0.55, stagger: 0.07 }, 0.4)
    }, d)
    tile.classList.add('is-lifted')
    return () => { ctx.revert(); tile.classList.remove('is-lifted') }
  }, [outfit, tile])
  useEffect(() => () => { lenisRef.current?.start() }, [])
  const close = () => ref.current?.close()

  return (
    <dialog ref={ref} className="plate" aria-label={outfit?.name} data-lenis-prevent onClose={() => { lenisRef.current?.start(); onClose() }} onClick={(e) => { if (!(e.target as Element).closest('.plate-paper')) close() }}>
      {outfit && <Sheet key={outfit.id} outfit={outfit} tile={tile} close={close} />}
    </dialog>
  )
}

function Sheet({ outfit, tile, close }: { outfit: Outfit; tile: HTMLElement | null; close: () => void }) {
  const pieces = wear(outfit), total = priceOf(outfit), free = total >= FREE_OVER
  const [size, setSize] = useState<Record<string, string>>(() => Object.fromEntries(pieces.filter(({ p }) => p.sizes.length === 1).map(({ p }) => [p.slug, p.sizes[0]])))
  const [ask, setAsk] = useState<string[]>([])
  const list = useRef<HTMLUListElement>(null)

  const need = (slugs: string[]) => {
    const missing = slugs.filter((s) => !size[s])
    setAsk(missing)
    if (missing.length) list.current?.querySelector<HTMLElement>(`[data-row="${missing[0]}"] .chip:not(:disabled)`)?.focus()
    return missing.length > 0
  }
  const put = (slug: string) => {
    const { p, colour = 0 } = pieces.find((l) => l.p.slug === slug)!
    useStore.getState().add({ slug, size: size[slug], colour: p.colours[colour].name, qty: 1 })
  }
  const all = async () => {
    if (need(pieces.map((l) => l.p.slug))) return
    pieces.forEach((l) => put(l.p.slug))
    useStore.getState().say(`${outfit.name} is in your bag`)
    close()
    await Promise.all(pieces.map(async ({ p, colour = 0 }, i) => {
      await new Promise((r) => setTimeout(r, 60 + i * 130))
      await flyToBag(tile?.querySelector(`[data-piece="${p.slug}"]`), p.image, p.colours[colour].filter)
    }))
    useStore.getState().setBag(true)
  }

  return (
    <div className="plate-paper">
      <button type="button" aria-label="Close" className="absolute right-4 top-4 z-10 grid size-11 place-items-center" onClick={close}><X strokeWidth={1.4} /></button>
      <div className="plate-art"><Ornament kind="spray" className="!z-0 bottom-3 left-3 w-[38%]" /><FlatLay outfit={outfit} sizes="(min-width:768px) 22rem, 60vw" /></div>
      <div className="min-w-0 px-6 pb-8 pt-2 sm:px-9 md:py-7">
        <h2 className="plate-row pr-10 text-[clamp(1.9rem,2.9vw,2.5rem)] text-cherry">{outfit.name}</h2>
        <ul ref={list} className="mt-3">
          {pieces.map(({ p, colour = 0 }) => (
            <li key={p.slug} data-row={p.slug} className="plate-row border-t border-(--gold)/50 py-3">
              <p className="flex justify-between gap-4 leading-snug"><span><Link href={`/product/${p.slug}`} className="link font-medium">{p.name}</Link>{p.colours.length > 1 && <span className="block text-sm">in {p.colours[colour].name.toLowerCase()}</span>}</span><span>{inr(p.price)}</span></p>
              <div className="mt-2">
                <SizePicker p={p} value={size[p.slug] ?? null} error={ask.includes(p.slug)} onChange={(s) => { setSize((v) => ({ ...v, [p.slug]: s })); setAsk((a) => a.filter((x) => x !== p.slug)) }} />
              </div>
            </li>
          ))}
        </ul>
        <dl className="plate-row plate-sum">
          <div><dt>{pieces.length} pieces</dt><dd>{inr(total)}</dd></div>
          <div><dt>Standard delivery</dt><dd>{free ? 'Free' : inr(SHIPPING.standard.fee)}</dd></div>
          <div className="display !mt-2 text-[1.7rem] text-cherry"><dt>Entire look</dt><dd>{inr(total + (free ? 0 : SHIPPING.standard.fee))}</dd></div>
        </dl>
        <button type="button" className="plate-row btn mt-5 w-full" onClick={all}>Add entire look to bag</button>
      </div>
    </div>
  )
}
