'use client'
import { useCallback } from 'react'
import type { Product } from '@/lib/products'
import { useStore } from '@/lib/store'
import { flyToBag } from '@/lib/motion'

/** Adds to the bag straight away, then plays the garment into the bag icon. */
export function useAdd() {
  return useCallback(async ({ p, size, colour = 0, qty = 1, from, open }: { p: Product; size: string; colour?: number; qty?: number; from?: Element | null; open?: boolean }) => {
    const c = p.colours[colour], st = useStore.getState()
    st.add({ slug: p.slug, size, colour: c.name, qty })
    st.say(`${p.name} is in your bag`)
    await flyToBag(from, p.image, c.filter)
    if (open) useStore.getState().setBag(true)
  }, [])
}
