'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { groups, looks, type Product } from '@/lib/products'
import { inr, MAX_QTY } from '@/lib/store'
import { Garment } from '@/components/ui/Garment'
import { SizePicker, Swatches } from './Pickers'
import { WishButton } from './WishButton'
import { PinCheck } from './PinCheck'
import { useAdd } from './useAdd'
import { Ornament } from '@/components/ui/Ornament'
import { Arcs } from '@/components/ui/Heaven'
import { SkyHeader } from '@/components/ui/SkyHeader'

const silkFor: Record<string, string> = { tops: 'cream', knitwear: 'blush', outerwear: 'cream', skirts: 'cherry', lounge: 'blush', accessories: 'cherry', denim: 'cream' }

export function ProductView({ p }: { p: Product }) {
  const [colour, setColour] = useState(0)
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : null)
  const [ask, setAsk] = useState(false)
  const [qty, setQty] = useState(1)
  const [view, setView] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const add = useAdd()
  const c = p.colours[colour]
  const look = looks.find((l) => l.pieces.includes(p.slug))
  const wide = p.w > p.h * 1.2
  const views = ['Front', 'Close up', 'On silk', ...(look ? ['Styled'] : [])]

  const scene = (i: number, big: boolean) => {
    const sizes = big ? '(min-width: 1024px) 55vw, 95vw' : '110px'
    if (i === 3 && look) return <Image src={look.image} alt={big ? `${p.name} styled in the look “${look.title}”` : ''} fill sizes={sizes} className="object-cover" />
    if (i === 2) return (<><Image src={`/images/editorial/silk-${silkFor[p.category]}.jpg`} alt="" fill sizes={sizes} className="object-cover" /><span className="absolute inset-[11%] -rotate-6"><Garment p={p} colour={c} sizes={sizes} alt={big ? `${p.name} laid on silk` : ''} /></span></>)
    if (i === 1) return <span className={`absolute ${wide ? '-inset-[35%]' : p.h > p.w * 2 ? '-inset-x-[60%] -bottom-[160%] top-[4%]' : '-inset-x-[45%] -bottom-[75%] -top-[12%]'}`}><Garment p={p} colour={c} sizes={big ? '1200px' : '200px'} alt={big ? `${p.name}, fabric detail` : ''} /></span>
    return <><Image src="/images/heaven/sky-3.jpg" alt="" fill sizes={sizes} className="object-cover opacity-70" />{big && <Arcs className="text-cream" />}<span className="absolute inset-[9%]"><Garment p={p} colour={c} sizes={sizes} priority={big} alt={big ? `${p.name} in ${c.name}` : ''} /></span></>
  }
  const zoom = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect(), el = stage.current!
    el.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`
    el.style.transform = 'scale(1.55)'
  }
  const group = Object.entries(groups).find(([, g]) => g.cats.includes(p.category))!

  return (
    <div className="relative isolate">
    <SkyHeader className="h-[46rem]" />
    <Ornament kind="spray" sway className="right-0 top-[34rem] w-[clamp(11rem,19vw,19rem)] -scale-x-100 max-lg:hidden" />
    <div className="wrap pt-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm"><Link className="link" href="/shop">Shop</Link> / <Link className="link" href={`/shop?category=${group[0]}`}>{group[1].label}</Link> / <span aria-current="page">{p.name}</span></nav>
      <div className="grid grid-cols-1 gap-x-14 gap-y-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[5/6] max-h-[calc(100svh-9rem)] w-full overflow-hidden bg-ivory" onPointerMove={zoom} onPointerLeave={() => { stage.current!.style.transform = '' }}>
            <div ref={stage} key={view} className="absolute inset-0 animate-[page-in_.5s] transition-transform duration-300 ease-out">{scene(view, true)}</div>
          </div>
          <div className="mt-3 flex gap-3" role="group" aria-label="Product images">
            {views.map((v, i) => <button key={v} type="button" aria-label={v} aria-pressed={view === i} onClick={() => setView(i)} className={`relative aspect-[11/14] w-[5.5rem] min-w-0 overflow-hidden bg-ivory ${view === i ? 'outline-1 outline-offset-2 outline-cherry' : ''}`}>{scene(i, false)}</button>)}
          </div>
        </div>

        <div className="lg:pt-4">
          {p.badge && <span className={`inline-block px-3 py-1 text-sm ${p.badge === 'New' ? 'bg-butter' : 'bg-blush'}`}>{p.badge === 'New' ? 'New in' : p.badge}</span>}
          <h1 className="mt-3 text-[clamp(2.7rem,4.6vw,4.4rem)] text-cherry">{p.name}</h1>
          <p className="mt-3 text-2xl">{inr(p.price)}{p.was && <s className="ml-3 text-lg opacity-70"><span className="sr-only">was </span>{inr(p.was)}</s>}</p>
          <p className="mt-5 max-w-prose prose-old">{p.description}</p>

          <div className="mt-7"><p className="mb-1 font-medium">Colour</p><Swatches p={p} value={colour} onChange={(i) => { setColour(i); if (view === 3) setView(0) }} /></div>
          <div className="mt-5">
            <p className="mb-2 flex max-w-md justify-between"><span className="font-medium">Size</span><Link href="/info/size-guide" className="link text-sm">Size guide</Link></p>
            <SizePicker p={p} value={size} error={ask} onChange={(s) => { setSize(s); setAsk(false) }} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Qty value={qty} onChange={setQty} name={p.name} />
            <button type="button" className="btn min-w-56 grow" onClick={() => (size ? add({ p, size, colour, qty, from: stage.current, open: true }) : setAsk(true))}>Add to bag</button>
            <WishButton slug={p.slug} name={p.name} label className="grow" />
          </div>

          <div className="mt-8"><PinCheck /></div>
          <div className="mt-8 border-t border-dashed border-rose">
            {[['Fit', <>{p.fit}.</>], ['Material and care', <>{p.material}<br />{p.care}</>], ['Delivery and returns', <>Free standard delivery over ₹2,499, otherwise ₹99. Send anything back within 14 days, unworn, with its tag on.</>]].map(([t, d], i) => (
              <details key={i} open={i === 0} className="group border-b border-dashed border-rose">
                <summary className="flex min-h-14 list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">{t}<Plus size={18} strokeWidth={1.4} className="transition-transform group-open:rotate-45" /></summary>
                <p className="pb-5">{d}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}

export function Qty({ value, onChange, name, min = 1 }: { value: number; onChange: (n: number) => void; name: string; min?: number }) {
  const b = 'grid size-11 place-items-center disabled:opacity-40'
  return (
    <div className="flex w-fit items-center border border-rose bg-[#fffdfa]" role="group" aria-label={`Quantity of ${name}`}>
      <button type="button" className={b} aria-label="One fewer" disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={15} /></button>
      <span className="w-6 text-center tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={b} aria-label="One more" disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)}><Plus size={15} /></button>
    </div>
  )
}
