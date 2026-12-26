import Image from 'next/image'

const art = { doves: [1423, 950], spray: [1472, 2342], column: [688, 1051] } as const

/** A faint watercolour accent. Place it with classes inside a `relative isolate` parent; it never takes clicks. */
export function Ornament({ kind, className = '', sway, sizes = '(min-width:768px) 26vw, 50vw' }: { kind: keyof typeof art; className?: string; sway?: boolean; sizes?: string }) {
  const [w, h] = art[kind]
  return <Image src={`/images/ornaments/${kind}.webp`} alt="" width={w} height={h} sizes={sizes} draggable={false} className={`orn orn-${kind} ${sway ? 'orn-sway' : ''} ${className}`} />
}

/** Repeating trims: a run of roses, the same roses between gilt bands, or a strip of lace. */
export const Trim = ({ kind, className = '' }: { kind: 'garland' | 'frieze' | 'lace' | 'lace-side'; className?: string }) => <div aria-hidden="true" className={`trim trim-${kind} ${className}`} />
