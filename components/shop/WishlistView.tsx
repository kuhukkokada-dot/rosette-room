'use client'
import Link from 'next/link'
import { pick } from '@/lib/products'
import { useStore } from '@/lib/store'
import { Ornament } from '@/components/ui/Ornament'
import { ProductCard } from './ProductCard'
export function WishlistView() {
  const { wishlist, hydrated } = useStore()
  return (
    <div className="relative isolate overflow-clip">
    <Ornament kind="spray" sway className="-bottom-24 -right-[4vw] w-[clamp(11rem,22vw,22rem)] -scale-x-100" />
    <div className="wrap min-h-[70svh] pb-24 pt-12 sm:pt-16">
      <h1 className="text-[clamp(3rem,8vw,6.5rem)] text-cherry">Things you love</h1>
      {!hydrated ? null : wishlist.length ? (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">{pick(...wishlist).map((p) => <li key={p.slug}><ProductCard p={p} /></li>)}</ul>
      ) : (
        <><Ornament kind="doves" className="!static mt-6 w-64" /><p className="mt-4 max-w-md prose-old">Nothing saved yet. Tap the heart on any piece and it will wait for you here.</p><Link href="/shop" className="btn mt-7">Find something to love</Link></>
      )}
    </div>
    </div>
  )
}
