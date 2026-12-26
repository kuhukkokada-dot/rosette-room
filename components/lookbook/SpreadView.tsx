import Link from 'next/link'
import type { CSSProperties } from 'react'
import { arrow, SHEET, type Sheet, type Spread } from '@/lib/spreads'
import { bySlug } from '@/lib/products'
import { inr } from '@/lib/store'
import { Garment } from '@/components/ui/Garment'

const pc = (n: number) => `${n.toFixed(2)}%`
const sheets: Sheet[] = ['d', 'm']

/** One outfit pinned out large, each garment annotated by hand. */
export function SpreadView({ spread, first, active, onLook }: { spread: Spread; first: boolean; active: boolean; onLook: (on: boolean) => void }) {
  return (
    <div className="sp" data-spread={spread.outfit.id} inert={!active} style={{ visibility: first ? 'visible' : 'hidden' }}>
      {spread.pieces.map(({ slug, colour, z, pins }) => {
        const p = bySlug(slug)!, href = `/product/${slug}`
        const vars: Record<string, string | number> = { zIndex: z, aspectRatio: `${p.w}/${p.h}` }, text: Record<string, string> = {}
        for (const s of sheets) {
          const { g, t } = pins[s], { w, h } = SHEET[s]
          Object.assign(vars, { [`--${s}l`]: pc(((g[0] - g[2] / 2) / w) * 100), [`--${s}t`]: pc((g[1] / h) * 100), [`--${s}w`]: pc((g[2] / w) * 100), [`--${s}r`]: `${g[3]}deg` })
          Object.assign(text, { [`--${s}l`]: pc((t[0] / w) * 100), [`--${s}t`]: pc((t[1] / h) * 100), [`--${s}w`]: pc((t[2] / w) * 100) })
        }
        return (
          <div key={slug} className="sp-item" onPointerEnter={(e) => e.pointerType === 'mouse' && onLook(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && onLook(false)}>
            <Link href={href} data-piece={slug} className="sp-garment" style={vars as CSSProperties} draggable={false} tabIndex={-1} aria-hidden="true">
              <span className="sp-lift"><Garment p={p} colour={p.colours[colour]} sizes="(min-width:1024px) 26vw, 66vw" priority={first} /></span>
            </Link>
            {sheets.map((s) => {
              const a = arrow(pins[s], slug, s)
              return (
                <svg key={s} aria-hidden="true" viewBox={`0 0 ${SHEET[s].w} ${SHEET[s].h}`} className={`sp-ink sp-${s}`}>
                  <path className="sp-line" pathLength={1} d={a.line} /><path className="sp-head" pathLength={1} d={a.head} />
                </svg>
              )
            })}
            <Link href={href} className="sp-label" style={text as CSSProperties} draggable={false} onFocus={(e) => e.target.matches(':focus-visible') && onLook(true)} onBlur={() => onLook(false)}>
              <span className="sp-write">{p.name}</span><span className="sp-write sp-price">{inr(p.price)}</span>
            </Link>
          </div>
        )
      })}
    </div>
  )
}
