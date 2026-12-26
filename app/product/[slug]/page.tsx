import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { bySlug, products, related } from '@/lib/products'
import { ProductView } from '@/components/shop/ProductView'
import { ProductCard } from '@/components/shop/ProductCard'
import { Ornament, Trim } from '@/components/ui/Ornament'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = bySlug((await params).slug)
  return p ? { title: p.name, description: p.blurb } : {}
}
export default async function Page({ params }: Props) {
  const p = bySlug((await params).slug)
  if (!p) notFound()
  return (
    <>
      <ProductView p={p} />
      <Trim kind="garland" className="mt-20" />
      <section className="relative isolate overflow-clip" aria-labelledby="with">
        <Ornament kind="column" className="-right-[3vw] top-0 w-[clamp(11rem,21vw,21rem)] -scale-x-100" />
        <div className="wrap pb-24 pt-10">
        <h2 id="with" className="text-[clamp(2.2rem,4.6vw,3.8rem)] text-cherry">Hang it next to these.</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{related(p).map((r) => <li key={r.slug}><ProductCard p={r} /></li>)}</ul>
        </div>
      </section>
    </>
  )
}
