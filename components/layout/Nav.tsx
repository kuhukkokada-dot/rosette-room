'use client'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { Heart, Menu, Search, X } from 'lucide-react'
import { totals, useStore } from '@/lib/store'

const links = [
  ['Home', '/'], ['Shop All', '/shop'], ['Tops', '/shop?category=tops'], ['Bottoms', '/shop?category=bottoms'],
  ['Outerwear', '/shop?category=outerwear'], ['Accessories', '/shop?category=accessories'], ['Lookbook', '/lookbook'],
] as const

function Links({ className, onPick }: { className: string; onPick?: () => void }) {
  const path = usePathname(), cat = useSearchParams().get('category')
  const here = path + (path === '/shop' && cat ? `?category=${cat}` : '')
  return links.map(([label, href]) => (
    <Link key={href} href={href} onClick={onPick} aria-current={here === href ? 'page' : undefined} className={className}>{label}</Link>
  ))
}

export function Nav() {
  const { lines, wishlist, setBag, setSearch } = useStore()
  const count = totals(lines, null).count
  const [open, setOpen] = useState(false)
  const path = usePathname()
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
  const icon = 'relative grid size-11 place-items-center transition-colors hover:text-cherry'
  const badge = 'absolute right-0.5 top-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-cherry px-1 text-[0.68rem] font-medium leading-none text-cream'
  return (
    <header className="sticky top-0 z-50 border-b border-blush/60 bg-cream/95 backdrop-blur-sm">
      <div className="wrap grid h-[4.25rem] grid-cols-[1fr_auto_1fr] items-center lg:grid-cols-[auto_1fr_auto]">
        <div className="flex lg:order-2 lg:justify-center">
          <button className={`${icon} -ml-2.5 lg:hidden`} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X strokeWidth={1.4} /> : <Menu strokeWidth={1.4} />}</button>
          <nav aria-label="Main" className="hidden gap-4 font-text text-[1.12rem] lg:flex xl:gap-7">
            <Suspense><Links className="link whitespace-nowrap py-2 decoration-transparent aria-[current=page]:decoration-cherry" /></Suspense>
          </nav>
        </div>
        <Link href="/" className="display text-[1.3rem] max-lg:px-3 lg:order-1 tracking-[0.06em] text-cherry sm:text-[1.65rem]">ROSETTE ROOM</Link>
        <div className="flex justify-end lg:order-3">
          <button className={icon} aria-label="Search" onClick={() => setSearch(true)}><Search size={21} strokeWidth={1.4} /></button>
          <Link href="/wishlist" className={`${icon} max-[380px]:hidden`} aria-label={`Wishlist, ${wishlist.length} saved`}><Heart size={21} strokeWidth={1.4} />{wishlist.length > 0 && <span className={badge}>{wishlist.length}</span>}</Link>
          <button className={`${icon} -mr-2.5`} aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`} onClick={() => setBag(true)}>
            <span id="bag-icon" className="grid place-items-center">
              {/* A little handbag with a bow clasp */}
              <svg width="25" height="25" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round"><path d="M4 10h18l1.5 12.500h-21zM8.5 10c0-8 9-8 9 0" /><path d="M13 14.300c-2-2-4-1.8-4-.3s2 2 4 .7c2 1.3 4 .8 4-.7s-2-1.7-4 .3zm0 0-1.6 3.500M13 14.300l1.6 3.5" /></svg>
            </span>
            {count > 0 && <span className={badge}>{count}</span>}
          </button>
        </div>
      </div>
      <div inert={!open} className={`grid overflow-hidden bg-cream transition-[grid-template-rows] duration-500 ease-silk lg:hidden ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <nav aria-label="Mobile" className="min-h-0">
          <div className="wrap flex flex-col pb-6 pt-1">
            <Suspense><Links onPick={() => setOpen(false)} className="display border-b border-dashed border-blush py-3 text-[1.7rem] aria-[current=page]:text-cherry" /></Suspense>
            <Link href="/wishlist" onClick={() => setOpen(false)} className="link mt-4 self-start py-2">Wishlist ({wishlist.length})</Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
