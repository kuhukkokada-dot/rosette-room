import { products, type Product } from './products'
export function search(q: string, list: Product[] = products) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w))
  return list.filter((p) => {
    const hay = [p.name, p.blurb, p.description, p.category, p.material, ...p.colours.map((c) => c.name)].join(' ').toLowerCase()
    return words.every((w) => hay.includes(w))
  })
}
