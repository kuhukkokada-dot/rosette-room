'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { groups, products } from '@/lib/products'
import { search } from '@/lib/search'
import { SkyHeader } from '@/components/ui/SkyHeader'
import { Ornament, Trim } from '@/components/ui/Ornament'
import { ProductCard } from './ProductCard'

const SORTS = { bestselling: 'Bestselling', newest: 'Newest', low: 'Price, low to high', high: 'Price, high to low' } as const
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '24', '26', '28', '30', '32']

/** Filters live in the URL, so any view can be shared or bookmarked. */
export function Catalogue() {
  const router = useRouter(), params = useSearchParams()
  const cat = params.get('category') ?? '', q = params.get('q') ?? ''
  const sort = (params.get('sort') ?? 'bestselling') as keyof typeof SORTS
  const sizes = params.get('size')?.split(',').filter(Boolean) ?? []
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params)
    if (v) n.set(k, v); else n.delete(k)
    router.replace(`/shop${n.size ? `?${n}` : ''}`, { scroll: false })
  }
  const g = groups[cat]
  let list = q ? search(q) : products
  if (g) list = list.filter((p) => g.cats.includes(p.category))
  if (sizes.length) list = list.filter((p) => p.sizes.some((s) => sizes.includes(s) && !p.soldOut?.includes(s)))
  list = [...list].sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'newest' ? b.added - a.added : b.sold - a.sold)
  const filtered = !!(cat || q || sizes.length)

  const row = 'flex min-h-10 w-full items-baseline justify-between text-left transition-colors hover:text-cherry aria-pressed:text-cherry aria-pressed:underline aria-pressed:decoration-rose aria-pressed:underline-offset-4'
  const count = (cats?: string[]) => products.filter((p) => !cats || cats.includes(p.category)).length

  return (
    <div className="relative isolate overflow-x-clip">
    <SkyHeader />
    <Ornament kind="spray" sway className="-right-[7vw] top-[62rem] w-[clamp(12rem,22vw,22rem)] -scale-x-100" />
    <Ornament kind="column" className="-left-[3vw] bottom-0 w-[clamp(12rem,21vw,21rem)] max-lg:hidden" />
    <div className="wrap pb-24 pt-14 sm:pt-20">
      <div className="text-center">
        <h1 className="text-[clamp(3.2rem,10vw,8.5rem)] text-cherry">{q ? `“${q}”` : g ? g.label : 'The whole wardrobe'}</h1>
        <p className="mx-auto mt-4 max-w-md prose-old">{q ? 'Everything that matches your search.' : g ? g.line : 'Every ribbon, ruffle and good pair of pants in one place.'}</p>
      </div>

      <Trim kind="garland" className="mx-auto mt-10 max-w-3xl" />
      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-6 sm:mt-12 lg:grid-cols-[13.5rem_1fr]">
        <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
          <div role="group" aria-label="Category" className="max-lg:hidden">
            <h2 className="border-b border-rose pb-2 text-2xl text-cherry">Pieces</h2>
            <div className="py-2">
              <button type="button" className={row} aria-pressed={!cat} onClick={() => set('category', '')}><span>Everything</span><span className="text-sm">{count()}</span></button>
              {Object.entries(groups).map(([id, x]) => <button key={id} type="button" className={row} aria-pressed={cat === id} onClick={() => set('category', id)}><span>{x.label}</span><span className="text-sm">{count(x.cats)}</span></button>)}
            </div>
          </div>
          <div role="group" aria-label="Category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:hidden">
            <button type="button" className="chip shrink-0 px-4" aria-pressed={!cat} onClick={() => set('category', '')}>Everything</button>
            {Object.entries(groups).map(([id, x]) => <button key={id} type="button" className="chip shrink-0 px-4" aria-pressed={cat === id} onClick={() => set('category', id)}>{x.label}</button>)}
          </div>
          <div role="group" aria-label="Size" className="mt-4 lg:mt-6">
            <h2 className="border-b border-rose pb-2 text-2xl text-cherry">Size</h2>
            <div className="mt-4 flex flex-wrap gap-1.5">{SIZES.map((s) => <button key={s} type="button" className="chip" aria-pressed={sizes.includes(s)} onClick={() => set('size', (sizes.includes(s) ? sizes.filter((x) => x !== s) : [...sizes, s]).join(','))}>{s}</button>)}</div>
          </div>
        </aside>

        <div>
      <div className="mb-7 flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p aria-live="polite">{list.length} {list.length === 1 ? 'piece' : 'pieces'}{filtered && <button type="button" className="link ml-4 min-h-11 text-cherry" onClick={() => router.replace('/shop', { scroll: false })}>Clear filters</button>}</p>
        <label className="flex items-center gap-3">Sort by
          <select className="field w-auto pr-8" value={sort} onChange={(e) => set('sort', e.target.value)}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
      </div>

      {list.length ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-3 md:gap-x-7">
          {list.map((p, i) => <li key={p.slug} className="animate-[look-in_.6s_var(--ease-silk)_both]" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}><ProductCard p={p} priority={i < 4} /></li>)}
        </ul>
      ) : (
        <div className="grid place-items-center bg-ivory px-6 py-16 text-center">
          <Ornament kind="doves" className="!static mb-5 w-56" />
          <p className="display text-4xl text-cherry">Nothing on this rail yet.</p>
          <p className="mt-3">Try another size, or clear the filters to see everything.</p>
          <button type="button" className="btn mt-6" onClick={() => router.replace('/shop', { scroll: false })}>Clear filters</button>
        </div>
      )}
        </div>
      </div>
    </div>
    </div>
  )
}
