'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Ornament } from '@/components/ui/Ornament'
import { inr, useStore } from '@/lib/store'
import { BagLine } from './BagDrawer'
export function Confirmation() {
  const { order: o, hydrated } = useStore()
  if (!hydrated) return <div className="min-h-[70svh]" />
  if (!o) return <div className="wrap min-h-[70svh] pt-16"><h1 className="text-6xl text-cherry">No recent order.</h1><Link href="/shop" className="btn mt-7">Shop the collection</Link></div>
  return (
    <div className="relative overflow-hidden">
      <Image src="/images/editorial/silk-blush.jpg" alt="" fill sizes="100vw" className="object-cover" />
      <div className="wrap relative grid place-items-center py-14 sm:py-20">
        <Image src="/images/rack/satin-bow.png" alt="" width={260} height={260} className="lift relative z-[2] -mb-16 w-44 animate-[look-in_1s_var(--ease-silk)]" />
        <div className="relative isolate w-full max-w-2xl overflow-clip bg-cream px-6 pb-10 pt-24 shadow-[0_30px_60px_rgb(92_48_62/.22)] sm:px-12">
          <Ornament kind="spray" className="-left-20 -top-24 w-48 -scale-y-100" />
          <Ornament kind="spray" className="-bottom-24 -right-14 w-56 -scale-x-100" />
          <h1 className="text-center text-[clamp(2.6rem,6vw,4.4rem)] text-cherry">All wrapped up, {o.name}.</h1>
          <p className="mt-4 text-center text-lg">Order <b>{o.id}</b> would reach {o.city} between {o.eta}.</p>
          <p className="mx-auto mt-3 w-fit bg-butter px-4 py-1.5 text-center">Demo order. No payment was taken.</p>
          <ul className="mt-8 border-t border-dashed border-rose">{o.lines.map((l) => <BagLine key={l.key} l={l} plain />)}</ul>
          <dl className="space-y-1 border-t border-dashed border-rose pt-4 [&>div]:flex [&>div]:justify-between">
            <div><dt>Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>
            {o.discount > 0 && <div><dt>Discount</dt><dd>−{inr(o.discount)}</dd></div>}
            <div><dt>{o.method} shipping</dt><dd>{o.shipping ? inr(o.shipping) : 'Free'}</dd></div>
            <div className="text-xl font-medium text-cherry"><dt>Total</dt><dd>{inr(o.total)}</dd></div>
          </dl>
          <Link href="/shop" className="btn mt-8 w-full">Keep browsing</Link>
        </div>
      </div>
    </div>
  )
}
