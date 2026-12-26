'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import type { Product } from '@/lib/products'
import { inr } from '@/lib/store'
import { gsap, reduced, useGSAP } from '@/lib/motion'
import { useAdd } from '@/components/shop/useAdd'
import { SizePicker, Swatches } from '@/components/shop/Pickers'
import { WishButton } from '@/components/shop/WishButton'

/** The paper tag tied to the rail beside whichever garment is in front. */
export function SwingTag({ p, colour, onColour, from }: { p: Product; colour: number; onColour: (i: number) => void; from: () => Element | null | undefined }) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<string | null>(null)
  const [ask, setAsk] = useState(false)
  const add = useAdd()
  useGSAP(() => {
    if (reduced()) return
    gsap.fromTo(ref.current, { rotate: 7 }, { rotate: 0, duration: 2.2, ease: 'elastic.out(1.1, 0.32)', transformOrigin: '50% 0%' })
  }, [])
  return (
    <div ref={ref} className="tag">
      <span className="tag-shadow" aria-hidden="true" />
      <svg className="relative mx-auto block h-[66px] w-10 max-[899px]:h-6" viewBox="0 0 40 66" preserveAspectRatio="none" fill="none" stroke="#d99eae" strokeWidth="2" aria-hidden="true"><path d="M16 0C10 30 24 44 20 66M24 0c7 28-6 44-4 66" /></svg>
      <div className="tag-paper -mt-[42px] max-[899px]:mt-0">
        <div className="relative">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[1.85rem] text-cherry">{p.name}</h3>
            <WishButton slug={p.slug} name={p.name} className="-mr-2 -mt-1" />
          </div>
          <p className="mt-1 text-lg">{inr(p.price)}</p>
          <p className="mt-2 text-[0.95rem] leading-snug">{p.blurb}</p>
          <div className="mt-3"><Swatches p={p} value={colour} onChange={onColour} /></div>
          <div className="mt-3"><SizePicker p={p} value={size} onChange={(s) => { setSize(s); setAsk(false) }} error={ask} /></div>
          <button type="button" className="btn mt-4 w-full" onClick={() => (size ? add({ p, size, colour, from: from() }) : setAsk(true))}>{size ? 'Add to bag' : 'Choose a size'}</button>
          <Link href={`/product/${p.slug}`} className="link mt-3 inline-block py-1 text-[0.95rem]">View details</Link>
        </div>
      </div>
    </div>
  )
}
