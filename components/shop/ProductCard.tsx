'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import type { Product } from '@/lib/products'
import { inr } from '@/lib/store'
import { Garment } from '@/components/ui/Garment'
import { useAdd } from './useAdd'
import { WishButton } from './WishButton'

export function ProductCard({ p, sizes, priority }: { p: Product; sizes?: string; priority?: boolean }) {
  const [colour, setColour] = useState(0)
  const [open, setOpen] = useState(false)
  const img = useRef<HTMLSpanElement>(null)
  const add = useAdd()
  const quick = (size: string) => { add({ p, size, colour, from: img.current }); setOpen(false) }
  return (
    <article className="card relative" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="relative">
        <Link href={`/product/${p.slug}`} aria-label={p.name} className="card-stage">
          <span ref={img} className="card-img"><Garment p={p} colour={p.colours[colour]} sizes={sizes} priority={priority} /></span>
        </Link>
        {p.badge && <span className={`pointer-events-none absolute left-0 bottom-4 px-3 py-1 text-sm ${p.badge === 'New' ? 'bg-butter' : p.badge === 'Bestseller' ? 'bg-blush' : 'bg-cherry text-cream'}`}>{p.badge === 'New' ? 'New in' : p.badge}</span>}
        <WishButton slug={p.slug} name={p.name} className="absolute -right-1 -top-1 z-[2]" />
        <div inert={!open} className={`absolute inset-x-0 bottom-0 bg-cream/95 p-3 transition-[transform,opacity] duration-400 ease-silk ${open ? '' : 'translate-y-3 opacity-0'}`}>
          <p className="mb-2 text-sm">{p.sizes.length > 1 ? 'Which size?' : 'One size fits everyone'}</p>
          <div className="flex flex-wrap gap-1">{p.sizes.map((s) => <button key={s} type="button" className="chip" disabled={p.soldOut?.includes(s)} aria-label={`Add size ${s} to bag`} onClick={() => quick(s)}>{s}</button>)}</div>
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-x-2 max-sm:flex-col">
        <div className="min-w-0">
          <h3 className="font-sans text-[1rem] font-medium leading-snug tracking-normal"><Link href={`/product/${p.slug}`} className="link decoration-transparent">{p.name}</Link></h3>
          <p>{inr(p.price)}{p.was && <s className="ml-2 opacity-70"><span className="sr-only">was </span>{inr(p.was)}</s>}</p>
        </div>
        <button type="button" aria-expanded={open} aria-label={`Quick add ${p.name}`} onClick={() => setOpen(!open)} className="link min-h-11 shrink-0 text-cherry sm:px-1">{open ? 'Close' : 'Quick add'}</button>
      </div>
      <div className="-ml-2 flex" role="group" aria-label="Colours">
        {p.colours.map((c, i) => <button key={c.name} type="button" title={c.name} aria-label={c.name} aria-pressed={i === colour} onClick={() => setColour(i)} className="grid size-8 place-items-center"><span className={`size-4 rounded-full border border-mauve/60 ${i === colour ? 'ring-1 ring-cherry ring-offset-2 ring-offset-cream' : ''}`} style={{ background: c.hex }} /></button>)}
      </div>
    </article>
  )
}
