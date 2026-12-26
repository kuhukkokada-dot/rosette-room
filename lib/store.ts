'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bySlug } from './products'

export type Line = { key: string; slug: string; size: string; colour: string; qty: number }
export type Order = { id: string; lines: Line[]; total: number; subtotal: number; discount: number; shipping: number; method: string; eta: string; name: string; city: string }
type State = {
  lines: Line[]; wishlist: string[]; coupon: string | null; order: Order | null; hydrated: boolean
  bagOpen: boolean; searchOpen: boolean; toast: { id: number; text: string } | null
  add: (l: Omit<Line, 'key'>) => void; setQty: (key: string, qty: number) => void; remove: (key: string) => void
  toggleWish: (slug: string) => void; setCoupon: (c: string | null) => void
  placeOrder: (o: Order) => void; setBag: (o: boolean) => void; setSearch: (o: boolean) => void; say: (text: string) => void
}
export const MAX_QTY = 9
export const useStore = create<State>()(
  persist(
    (set) => ({
      lines: [], wishlist: [], coupon: null, order: null, hydrated: false, bagOpen: false, searchOpen: false, toast: null,
      add: (l) => set((s) => {
        const key = `${l.slug}|${l.size}|${l.colour}`
        const has = s.lines.find((x) => x.key === key)
        return { lines: has ? s.lines.map((x) => (x.key === key ? { ...x, qty: Math.min(MAX_QTY, x.qty + l.qty) } : x)) : [...s.lines, { ...l, key }] }
      }),
      setQty: (key, qty) => set((s) => ({ lines: qty < 1 ? s.lines.filter((l) => l.key !== key) : s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)) })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      toggleWish: (slug) => set((s) => ({ wishlist: s.wishlist.includes(slug) ? s.wishlist.filter((x) => x !== slug) : [...s.wishlist, slug] })),
      setCoupon: (coupon) => set({ coupon }),
      placeOrder: (order) => set({ order, lines: [], coupon: null }),
      setBag: (bagOpen) => set({ bagOpen }),
      setSearch: (searchOpen) => set({ searchOpen }),
      say: (text) => set({ toast: { id: Date.now(), text } }),
    }),
    { name: 'rosette-room', skipHydration: true, partialize: (s) => ({ lines: s.lines, wishlist: s.wishlist, coupon: s.coupon, order: s.order }) },
  ),
)

export const COUPONS: Record<string, { off: number; label: string }> = {
  LOVELETTER: { off: 0.1, label: '10% off' },
  PIROUETTE: { off: 0.15, label: '15% off' },
}
export const FREE_OVER = 2499
export const SHIPPING = {
  standard: { label: 'Standard', fee: 99, extra: 0 },
  express: { label: 'Express', fee: 249, extra: -2 },
} as const
export type ShippingId = keyof typeof SHIPPING

export function totals(lines: Line[], coupon: string | null, method: ShippingId = 'standard') {
  const subtotal = lines.reduce((n, l) => n + (bySlug(l.slug)?.price ?? 0) * l.qty, 0)
  const discount = coupon && COUPONS[coupon] ? Math.round(subtotal * COUPONS[coupon].off) : 0
  const after = subtotal - discount
  const free = after >= FREE_OVER && method === 'standard'
  const shipping = !lines.length || free ? 0 : SHIPPING[method].fee
  return { subtotal, discount, after, shipping, total: after + shipping, count: lines.reduce((n, l) => n + l.qty, 0), toFree: Math.max(0, FREE_OVER - after) }
}
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

/** Simulated delivery windows by the first digit of an Indian PIN code. */
const ZONES: Record<string, [string, number, number]> = {
  '1': ['the north', 2, 4], '2': ['Uttar Pradesh and Uttarakhand', 3, 5], '3': ['Rajasthan and Gujarat', 3, 5], '4': ['the west', 2, 4],
  '5': ['the Deccan', 3, 5], '6': ['the south', 4, 6], '7': ['the east', 5, 7], '8': ['Bihar and Jharkhand', 5, 7],
}
export const validPin = (p: string) => /^[1-8]\d{5}$/.test(p)
export function estimate(pin: string, method: ShippingId = 'standard') {
  if (!validPin(pin)) return null
  const [zone, a, b] = ZONES[pin[0]]
  const x = SHIPPING[method].extra
  const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() + Math.max(1, n + x)); return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) }
  return { zone, from: day(a), to: day(b) }
}
