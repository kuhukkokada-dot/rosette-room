'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { products } from '@/lib/products'
import { search } from '@/lib/search'
import { inr, useStore } from '@/lib/store'
import { Garment } from '@/components/ui/Garment'

export function SearchPanel() {
  const { searchOpen: open, setSearch } = useStore()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()
  useEffect(() => {
    if (!open) return
    const last = document.activeElement as HTMLElement | null
    setQ('')
    const t = setTimeout(() => input.current?.focus(), 60)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setSearch(false)
    addEventListener('keydown', k)
    return () => { clearTimeout(t); removeEventListener('keydown', k); last?.focus?.() }
  }, [open, setSearch])
  const hits = q.trim() ? search(q) : [...products].sort((a, b) => b.sold - a.sold)
  return (
    <>
      <div className="scrim" data-open={open} onClick={() => setSearch(false)} />
      <div role="dialog" aria-modal="true" aria-label="Search" inert={!open} data-lenis-prevent
        className={`fixed inset-x-0 top-0 z-[70] max-h-[92svh] overflow-y-auto bg-cream transition-[transform,visibility] duration-500 ease-silk ${open ? 'visible' : 'invisible -translate-y-full'}`}>
        <div className="wrap py-8">
          <form className="flex items-end gap-4" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { router.push(`/shop?q=${encodeURIComponent(q.trim())}`); setSearch(false) } }}>
            <label className="grow">
              <span className="text-sm">What are you looking for?</span>
              <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="lace, bows, pink knit" className="display w-full border-b border-cherry bg-transparent py-2 text-[clamp(1.8rem,5vw,3.4rem)] text-cherry outline-none placeholder:text-rose" />
            </label>
            <button type="button" aria-label="Close search" className="grid size-11 place-items-center" onClick={() => setSearch(false)}><X strokeWidth={1.4} /></button>
          </form>
          <p className="mt-6">{q.trim() ? (hits.length ? `${hits.length} ${hits.length === 1 ? 'piece' : 'pieces'} found` : `Nothing matches “${q}”. Try lace, bow, knit or pink.`) : 'Loved right now'}</p>
          <ul className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {hits.slice(0, 6).map((p) => (
              <li key={p.slug} className="card">
                <Link href={`/product/${p.slug}`} onClick={() => setSearch(false)}>
                  <span className="card-stage"><span className="card-img"><Garment p={p} sizes="200px" /></span></span>
                  <span className="mt-2 block leading-snug">{p.name}</span>{inr(p.price)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
