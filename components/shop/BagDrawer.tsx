'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { bySlug } from '@/lib/products'
import { COUPONS, FREE_OVER, inr, totals, useStore, type Line } from '@/lib/store'
import { Garment } from '@/components/ui/Garment'
import { Bow } from '@/components/ui/Bow'
import { Ornament, Trim } from '@/components/ui/Ornament'
import { Qty } from './ProductView'

export function BagDrawer() {
  const { bagOpen: open, setBag, lines, coupon } = useStore()
  const t = totals(lines, coupon)
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const last = document.activeElement as HTMLElement | null
    const f = setTimeout(() => close.current?.focus(), 60)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setBag(false)
    addEventListener('keydown', k)
    return () => { clearTimeout(f); removeEventListener('keydown', k); last?.focus?.() }
  }, [open, setBag])
  return (
    <>
      <div className="scrim" data-open={open} onClick={() => setBag(false)} />
      <aside className="drawer" data-open={open} inert={!open} role="dialog" aria-modal="true" aria-label="Shopping bag" data-lenis-prevent>
        <Trim kind="lace-side" className="absolute inset-y-0 right-full -scale-x-100" />
        <header className="flex items-center justify-between px-6 pb-3 pt-5">
          <h2 className="text-4xl text-cherry">Your bag</h2>
          <button ref={close} type="button" aria-label="Close bag" className="-mr-2.5 grid size-11 place-items-center" onClick={() => setBag(false)}><X strokeWidth={1.4} /></button>
        </header>
        {lines.length ? (
          <>
            <FreeShipping toFree={t.toFree} />
            <ul className="grow overflow-y-auto overscroll-contain px-6">{lines.map((l) => <BagLine key={l.key} l={l} />)}</ul>
            <div className="border-t border-dashed border-rose bg-ivory px-6 pb-6 pt-4">
              <CouponField />
              <Summary />
              <Link href="/checkout" className="btn mt-4 w-full" onClick={() => setBag(false)}>Go to checkout</Link>
            </div>
          </>
        ) : (
          <div className="grid grow place-content-center justify-items-center gap-4 px-8 text-center">
            <Ornament kind="doves" className="!static w-56" />
            <p className="display text-3xl text-cherry">Room for something pretty.</p>
            <p>Your bag is empty for now.</p>
            <Link href="/shop" className="btn mt-2" onClick={() => setBag(false)}>Shop the collection</Link>
          </div>
        )}
      </aside>
    </>
  )
}

function FreeShipping({ toFree }: { toFree: number }) {
  const pct = Math.min(100, ((FREE_OVER - toFree) / FREE_OVER) * 100)
  return (
    <div className="px-6 pb-3">
      <p className="text-[0.95rem]">{toFree ? <>Add <b>{inr(toFree)}</b> more for free standard shipping.</> : 'You have free standard shipping.'}</p>
      {/* a ribbon being pulled towards its bow */}
      <div className="relative mt-3 h-2 bg-powder" role="progressbar" aria-label="Progress to free shipping" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <div className="h-full origin-left bg-rose transition-transform duration-700 ease-silk" style={{ transform: `scaleX(${pct / 100})` }} />
        <span className="absolute -top-[7px] w-8 -translate-x-1/2 bg-cream text-cherry transition-[left] duration-700 ease-silk" style={{ left: `clamp(1rem, ${pct}%, calc(100% - 1rem))` }}><Bow /></span>
      </div>
    </div>
  )
}

export function BagLine({ l, plain }: { l: Line; plain?: boolean }) {
  const { setQty, remove } = useStore()
  const p = bySlug(l.slug)
  if (!p) return null
  const c = p.colours.find((x) => x.name === l.colour)
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-dashed border-blush py-4 last:border-0">
      <span className="relative block h-28 bg-ivory"><Garment p={p} colour={c} sizes="100px" className="!inset-2" /></span>
      <div className="flex flex-col">
        <p className="flex justify-between gap-3 leading-snug"><Link href={`/product/${p.slug}`} className="link font-medium decoration-transparent">{p.name}</Link><span className="tabular-nums">{inr(p.price * l.qty)}</span></p>
        <p className="text-sm">{l.colour}, {l.size}{plain && `, quantity ${l.qty}`}</p>
        {!plain && <div className="mt-auto flex items-center justify-between pt-2"><Qty value={l.qty} name={p.name} onChange={(n) => setQty(l.key, n)} /><button type="button" className="link min-h-11 text-sm" aria-label={`Remove ${p.name}`} onClick={() => remove(l.key)}>Remove</button></div>}
      </div>
    </li>
  )
}

export function CouponField() {
  const { coupon, setCoupon } = useStore()
  const [code, setCode] = useState('')
  const [bad, setBad] = useState(false)
  if (coupon) return <p className="flex items-center justify-between gap-3"><span className="bg-butter px-3 py-1"><b>{coupon}</b>, {COUPONS[coupon]?.label}</span><button type="button" className="link min-h-11 text-sm" onClick={() => setCoupon(null)}>Remove code</button></p>
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); const c = code.trim().toUpperCase(); if (COUPONS[c]) { setCoupon(c); setCode('') } else setBad(true) }}>
      <div className="flex">
        <input className="field min-w-0 border-r-0 uppercase placeholder:normal-case" aria-label="Coupon code" aria-invalid={bad} placeholder="Coupon code, try LOVELETTER" value={code} onChange={(e) => { setCode(e.target.value); setBad(false) }} />
        <button className="btn btn-soft shrink-0">Apply</button>
      </div>
      {bad && <p role="alert" className="mt-1 text-sm">That code isn’t one of ours. Try LOVELETTER.</p>}
    </form>
  )
}

export function Summary({ method = 'standard' }: { method?: 'standard' | 'express' }) {
  const { lines, coupon } = useStore()
  const t = totals(lines, coupon, method)
  const row = 'flex justify-between tabular-nums'
  return (
    <dl className="mt-3 space-y-1">
      <div className={row}><dt>Subtotal</dt><dd>{inr(t.subtotal)}</dd></div>
      {t.discount > 0 && <div className={row}><dt>Discount</dt><dd>−{inr(t.discount)}</dd></div>}
      <div className={row}><dt>Shipping estimate</dt><dd>{t.shipping ? inr(t.shipping) : 'Free'}</dd></div>
      <div className={`${row} display pt-1 text-2xl text-cherry`}><dt>Total</dt><dd className="font-sans text-xl font-medium">{inr(t.total)}</dd></div>
    </dl>
  )
}
