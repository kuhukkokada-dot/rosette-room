import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Ornament, Trim } from '@/components/ui/Ornament'
import { PinCheck } from '@/components/shop/PinCheck'

const demo = 'Rosette Room is a fictional shop, so this page shows how the policy would read.'
const pages: Record<string, { title: string; body: [string, string][] }> = {
  delivery: { title: 'Delivery', body: [['Standard, ₹99', 'Two to seven days, depending on your PIN code. Free when your order comes to ₹2,499 or more after discounts.'], ['Express, ₹249', 'About two days sooner than standard.'], ['Packaging', 'Tissue, a paper box and a length of satin ribbon. All of it can be reused.']] },
  returns: { title: 'Returns', body: [['Fourteen days', 'Send back anything unworn with its swing tag still tied on.'], ['Earrings', 'We can’t take back pierced earrings once the seal is open.'], ['Refunds', 'Refunds go to the way you paid, within five working days of the parcel reaching us.']] },
  'size-guide': { title: 'Size guide', body: [['How to measure', 'Measure over light clothing with the tape snug but not tight. Between two sizes, take the larger one in woven pieces and the smaller one in knits.']] },
  care: { title: 'Garment care', body: [['Lace and ribbon', 'Wash by hand in cool water. Untie bows first and press the ribbon flat while it is still slightly damp.'], ['Knits', 'Dry flat on a towel, then fold. Hangers stretch the shoulders.'], ['Satin', 'Turn it inside out and use a cool iron, or hang it in a steamy bathroom.']] },
  contact: { title: 'Contact', body: [['Write to us', 'hello@rosetteroom.example is a made-up address, but it is where we would answer you, usually within a day.'], ['Hours', 'Monday to Saturday, 10 am to 6 pm.']] },
  privacy: { title: 'Privacy', body: [['What this demo stores', 'Your bag, wishlist, coupon and last demo order are saved in this browser only. The saved order includes the first name and city you typed. Nothing is sent to a server.'], ['Clearing it', 'Clear this site’s data in your browser settings and everything is gone.']] },
  terms: { title: 'Terms', body: [['No real sales', 'Products, prices and delivery dates are invented. Placing an order here does not create a purchase.']] },
}
type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => Object.keys(pages).map((slug) => ({ slug }))
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: pages[(await params).slug]?.title })

export default async function Info({ params }: Props) {
  const { slug } = await params
  const p = pages[slug]
  if (!p) notFound()
  return (
    <div className="relative isolate overflow-clip">
    <Ornament kind="column" className="right-[4vw] top-16 w-[clamp(13rem,30vw,30rem)] -scale-x-100 max-md:-right-16 max-md:!opacity-25" />
    <div className="wrap min-h-[65svh] pb-24 pt-12 sm:pt-16">
      <h1 className="text-[clamp(3rem,8vw,6.5rem)] text-cherry">{p.title}</h1>
      <p className="mt-3 prose-old">{demo}</p>
      <Trim kind="garland" className="mt-6 max-w-xl !h-12" />
      {slug === 'size-guide' && (
        <div className="mt-10 max-w-3xl overflow-x-auto"><table className="w-full min-w-[34rem] text-left tabular-nums"><caption className="sr-only">Body measurements in centimetres</caption>
          <thead className="bg-powder"><tr>{['Size', 'Bust (cm)', 'Waist (cm)', 'Hip (cm)', 'Jeans'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>{[['XS', '78–82', '60–64', '86–90', '24'], ['S', '83–87', '65–69', '91–95', '26'], ['M', '88–92', '70–74', '96–100', '28'], ['L', '93–98', '75–80', '101–106', '30'], ['XL', '99–105', '81–87', '107–113', '32']].map((r) => <tr key={r[0]} className="border-b border-dashed border-rose">{r.map((c, i) => i ? <td key={i} className="px-4 py-3">{c}</td> : <th key={i} scope="row" className="px-4 py-3 font-medium">{c}</th>)}</tr>)}</tbody>
        </table></div>)}
      <dl className="mt-10 grid max-w-3xl gap-8">{p.body.map(([t, d]) => <div key={t}><dt className="display text-3xl">{t}</dt><dd className="mt-2 prose-old">{d}</dd></div>)}</dl>
      {slug === 'delivery' && <div className="mt-12"><PinCheck /></div>}
    </div>
    </div>
  )
}
