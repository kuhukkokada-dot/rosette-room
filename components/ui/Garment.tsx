import Image from 'next/image'
import type { Colour, Product } from '@/lib/products'
/** A transparent garment cut-out, contained and never stretched. */
export function Garment({ p, colour, sizes = '(min-width: 1024px) 300px, 45vw', priority, alt, className = '' }: { p: Product; colour?: Colour; sizes?: string; priority?: boolean; alt?: string; className?: string }) {
  const f = (colour ?? p.colours[0]).filter
  return (
    <span className={`lift absolute inset-0 block ${className}`}>
      <Image src={p.image} alt={alt ?? ''} fill sizes={sizes} preload={priority} className="object-contain" style={f ? { filter: f } : undefined} draggable={false} />
    </span>
  )
}
