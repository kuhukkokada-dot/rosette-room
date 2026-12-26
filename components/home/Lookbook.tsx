'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { pick, type Look, type Product } from '@/lib/products'
import { inr } from '@/lib/store'
import { lenisRef } from '@/lib/motion'
import { Garment } from '@/components/ui/Garment'
import { useAdd } from '@/components/shop/useAdd'
import { SizePicker } from '@/components/shop/Pickers'

function Piece({ p }: { p: Product }) {
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : null)
  const [ask, setAsk] = useState(false)
  const img = useRef<HTMLSpanElement>(null)
  const add = useAdd()
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-dashed border-rose py-5 last:border-0">
      <span ref={img} className="relative block h-28 bg-ivory"><Garment p={p} sizes="100px" className="!inset-2" /></span>
      <div>
        <p className="flex justify-between gap-3 leading-snug"><Link href={`/product/${p.slug}`} className="link font-medium">{p.name}</Link><span>{inr(p.price)}</span></p>
        <div className="mt-2"><SizePicker p={p} value={size} error={ask} onChange={(s) => { setSize(s); setAsk(false) }} /></div>
        <button type="button" className="link mt-1 min-h-11 text-cherry" onClick={() => (size ? add({ p, size }) : setAsk(true))}>Add to bag</button>
      </div>
    </li>
  )
}

export function LookDialog({ look, onClose }: { look: Look | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (look && !d.open) { d.showModal(); lenisRef.current?.stop() }
    if (!look && d.open) d.close()
  }, [look])
  useEffect(() => () => { lenisRef.current?.start() }, [])
  return (
    <dialog ref={ref} className="look" aria-label={look?.title} data-lenis-prevent onClose={() => { lenisRef.current?.start(); onClose() }} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      {look && (
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative min-h-[17rem] md:min-h-[34rem]"><Image src={look.image} alt="" fill sizes="(min-width:768px) 32rem, 94vw" className="object-cover" /></div>
          <div className="relative p-6 sm:p-8">
            <button type="button" aria-label="Close" className="absolute right-3 top-3 grid size-11 place-items-center" onClick={() => ref.current?.close()}><X strokeWidth={1.4} /></button>
            <h2 className="pr-10 text-4xl text-cherry">{look.title}</h2>
            <p className="mt-2">{look.caption}</p>
            <ul className="mt-3">{pick(...look.pieces).map((p) => <Piece key={p.slug} p={p} />)}</ul>
          </div>
        </div>
      )}
    </dialog>
  )
}
