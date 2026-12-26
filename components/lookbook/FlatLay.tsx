import Link from 'next/link'
import { inr } from '@/lib/store'
import { wear, type Outfit } from '@/lib/outfits'
import { Garment } from '@/components/ui/Garment'

/** The assembled outfit. Every garment is its own cut-out and its own link. */
export function FlatLay({ outfit, eager, sizes = '(min-width:1024px) 16vw, 50vw' }: { outfit: Outfit; eager?: boolean; sizes?: string }) {
  return (
    <div className="lay">
      {wear(outfit).map(({ p, colour = 0, x, y, w, r, z }) => (
        <Link key={p.slug} href={`/product/${p.slug}`} data-piece={p.slug} draggable={false} className="lay-piece" aria-label={`${p.name}, ${inr(p.price)}. See details`}
          style={{ left: `${x - w / 2}%`, top: `${y}%`, width: `${w}%`, aspectRatio: `${p.w}/${p.h}`, rotate: `${r}deg`, zIndex: z }}>
          <span className="lay-lift"><Garment p={p} colour={p.colours[colour]} sizes={sizes} priority={eager} /></span>
        </Link>
      ))}
    </div>
  )
}
