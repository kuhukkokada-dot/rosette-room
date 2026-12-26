'use client'
import Image from 'next/image'
import { memo } from 'react'

/** How a garment meets its hanger. Numbers are in rack units (1 unit = 1px when a garment is 460px tall). */
export type Hang = {
  /** Distance from the rail to the top of the cut-out. */
  drop: number
  /** Half the hanger's width. */
  arm: number
  /** Relative garment height. */
  size?: number
  /** Off-shoulder pieces hang from satin loops, as they do in a shop. */
  loops?: [x: number, y: number]
  /** Nudges the garment so its centre of gravity sits under the hook. */
  shift?: number
}
export type ClothingItemProps = {
  image: string
  name: string
  price: string
  /** Index along the rail. */
  hangerPosition: number
  width: number
  height: number
  hang: Hang
  unit: number
  active: boolean
  filter?: string
  itemRef: (el: HTMLButtonElement | null) => void
  swingRef: (el: HTMLSpanElement | null) => void
  onHover: (i: number | null) => void
  onKeySelect: (i: number) => void
}

// Two silhouettes behind the photo give the cloth visible thickness when it turns. The photo
// fades slightly over them at an angle, which shades the garment without another layer.
const THICKNESS = [-5, -2.2]

export const ClothingItem = memo(function ClothingItem({ image, name, price, hangerPosition, width, height, hang, unit, active, filter, itemRef, swingRef, onHover, onKeySelect }: ClothingItemProps) {
  const h = 460 * unit * (hang.size ?? 1)
  const w = (h * width) / height
  const layer = image.replace('/rack/', '/rack/layers/').replace('.png', '')
  const a = hang.arm
  const edge = `${layer}-edge.webp`
  return (
    <button ref={itemRef} type="button" data-i={hangerPosition} className="rk-item" aria-pressed={active} aria-label={`${name}, ${price}`}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onKeySelect(hangerPosition) } }}>
      <span ref={swingRef} className="rk-swing">
        <svg className="rk-hanger" width="1" height="1" style={{ transform: `translateZ(-5px) scale(${unit})`, transformOrigin: '0 0' }} aria-hidden="true">
          <defs>
            <linearGradient id={`gold${hangerPosition}`} x1="0" x2="1"><stop stopColor="#a3774f" /><stop offset=".45" stopColor="#fbeed4" /><stop offset="1" stopColor="#b1855a" /></linearGradient>
            <linearGradient id={`pad${hangerPosition}`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fdeff1" /><stop offset=".5" stopColor="#ebc4ce" /><stop offset="1" stopColor="#c98d9f" /></linearGradient>
          </defs>
          <path d="M0 62V36C0 25 14 21 14 5A14 14 0 1 0-14 4" fill="none" stroke="#8a6340" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M0 62V36C0 25 14 21 14 5A14 14 0 1 0-14 4" fill="none" stroke="#e9cba0" strokeWidth="2.2" strokeLinecap="round" />
          <path d={`M${-a} 93C${-a * 0.7} 76 ${-a * 0.3} 66 0 60C${a * 0.3} 66 ${a * 0.7} 76 ${a} 93C${a + 9} 99 ${a + 4} 109 ${a - 5} 106C${a * 0.62} 92 ${a * 0.3} 84 0 82C${-a * 0.3} 84 ${-a * 0.62} 92 ${-a + 5} 106C${-a - 4} 109 ${-a - 9} 99 ${-a} 93Z`} fill={`url(#pad${hangerPosition})`} />
          {/* gathers in the satin padding */}
          {[-0.8, -0.6, -0.4, -0.2, 0.2, 0.4, 0.6, 0.8].map((t) => <path key={t} d={`M${a * t} ${64 + 27 * Math.abs(t) ** 1.3}q${3 * Math.sign(t)} 9 0 17`} stroke="#b97d90" strokeOpacity=".4" fill="none" />)}
          <path d="M0 62c-7-9-18-10-19-4s8 11 19 5c11 6 20 1 19-5S7 53 0 62zM0 64l-9 20M0 64l9 20" fill="#f3dde3" stroke="#a9566f" strokeWidth="1.3" strokeLinejoin="round" />
          {hang.loops && [-1, 1].map((s) => <path key={s} d={`M${s * hang.loops![0] - 3} ${72 + 18 * (hang.loops![0] / a)}V${hang.loops![1]}M${s * hang.loops![0] + 3} ${72 + 18 * (hang.loops![0] / a)}V${hang.loops![1]}`} stroke="#d99eae" strokeWidth="2.4" />)}
        </svg>
        <span className="rk-garment" onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(hangerPosition)} onPointerLeave={() => onHover(null)}
          style={{ width: w, height: h, left: -w / 2 + (hang.shift ?? 0) * unit, top: hang.drop * unit }}>
          {/* eslint-disable @next/next/no-img-element -- tiny pre-baked depth layers */}
          <img className="rk-shadow" src={`${layer}-shadow.webp`} alt="" draggable={false} style={{ transform: 'translate3d(14px, 20px, -46px)' }} />
          {THICKNESS.map((z, n) => <img key={z} className={n ? undefined : 'rk-deep'} src={edge} alt="" draggable={false} style={{ transform: `translateZ(${z}px)`, filter }} />)}
          <Image src={image} alt="" width={width} height={height} sizes="(min-width: 768px) 460px, 320px" quality={88} loading="eager" draggable={false} className="rk-photo" style={{ filter }} />
        </span>
        <span className="rk-label" aria-hidden="true">{name}</span>
      </span>
    </button>
  )
})
