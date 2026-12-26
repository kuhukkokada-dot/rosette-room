'use client'
import type { Product } from '@/lib/products'

export function SizePicker({ p, value, onChange, error }: { p: Product; value: string | null; onChange: (s: string) => void; error?: boolean }) {
  return (
    <div>
      <div role="group" aria-label="Size" className="flex flex-wrap gap-1.5">
        {p.sizes.map((s) => {
          const out = p.soldOut?.includes(s)
          return <button key={s} type="button" className="chip" disabled={out} aria-pressed={value === s} aria-label={out ? `${s}, sold out` : s} onClick={() => onChange(s)}>{s}</button>
        })}
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-cherry">Pick a size first.</p>}
    </div>
  )
}
export function Swatches({ p, value, onChange }: { p: Product; value: number; onChange: (i: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      <div role="group" aria-label="Colour" className="-ml-1.5 flex">
        {p.colours.map((c, i) => (
          <button key={c.name} type="button" aria-label={c.name} aria-pressed={i === value} onClick={() => onChange(i)} className="grid size-9 place-items-center">
            <span className={`block size-5 rounded-full border border-mauve/60 ${i === value ? 'ring-1 ring-cherry ring-offset-[3px] ring-offset-cream' : ''}`} style={{ background: c.hex }} />
          </button>
        ))}
      </div>
      <span className="ml-1 text-sm">{p.colours[value].name}</span>
    </div>
  )
}
