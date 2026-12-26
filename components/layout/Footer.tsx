import Link from 'next/link'
import { Bow, Lace } from '@/components/ui/Bow'
import { Ornament, Trim } from '@/components/ui/Ornament'
import { NewsletterForm } from '@/components/home/Newsletter'

const cols = [
  ['Shop', [['Shop all', '/shop'], ['Tops', '/shop?category=tops'], ['Skirts', '/shop?category=skirts'], ['Knitwear', '/shop?category=knitwear'], ['Outerwear', '/shop?category=outerwear'], ['Lookbook', '/lookbook']]],
  ['Help', [['Delivery', '/info/delivery'], ['Returns', '/info/returns'], ['Size guide', '/info/size-guide'], ['Garment care', '/info/care'], ['Contact', '/info/contact']]],
  ['Policies', [['Privacy', '/info/privacy'], ['Terms', '/info/terms']]],
] as const

export function Footer() {
  return (
    <footer className="relative isolate overflow-clip bg-powder">
      <Trim kind="lace" className="absolute inset-x-0 top-0 -z-10 !opacity-40" />
      <Ornament kind="spray" sway className="-bottom-28 -right-10 w-[clamp(13rem,22vw,21rem)] -scale-x-100" />
      <Lace color="var(--color-cream)" />
      <div className="wrap grid gap-12 pb-10 pt-14 lg:grid-cols-[1.25fr_1.6fr]">
        <div>
          <Bow className="mb-4 w-12 text-cherry" />
          <p className="display text-4xl text-cherry">Rosette Room</p>
          <p className="mt-4 max-w-sm prose-old">Romantic little things for your everyday wardrobe. Made in small runs, wrapped in tissue, tied with a ribbon you can keep.</p>
          <div className="mt-6 max-w-sm"><NewsletterForm compact /></div>
          <div className="mt-6 flex gap-1 text-cherry">
            {([['Instagram', 'https://www.instagram.com', <><rect key="a" x="3.5" y="3.5" width="17" height="17" rx="5" /><circle key="b" cx="12" cy="12" r="4" /><circle key="c" cx="17" cy="7" r=".6" fill="currentColor" /></>],
              ['Pinterest', 'https://www.pinterest.com', <><circle key="a" cx="12" cy="12" r="9" /><path key="b" d="M10 20l2.3-10M9 13.500C7 10 9 7 12.3 7c3 0 4.7 2 4 4.8-.6 2.7-3.5 4-5.2 2.2" /></>],
              ['YouTube', 'https://www.youtube.com', <><rect key="a" x="2.5" y="5.5" width="19" height="13" rx="4" /><path key="b" d="M10.5 9.500v5l4-2.500z" /></>]] as const).map(([n, href, d]) => (
              <a key={n} href={href} target="_blank" rel="noreferrer" aria-label={`${n} (opens in a new tab)`} className="grid size-11 place-items-center first:-ml-2.5 hover:text-espresso">
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">{d}</svg>
              </a>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {cols.map(([title, items]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-2xl text-cherry">{title}</h2>
              <ul className="mt-3">{items.map(([l, h]) => <li key={h}><Link href={h} className="link inline-block py-1.5 decoration-transparent">{l}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
      </div>
      <Trim kind="garland" className="mb-4 !h-11" />
      <p className="wrap border-t border-dashed border-rose py-5 text-sm">Rosette Room is a fictional shop made as a design demo. Nothing here is really for sale and no payments are taken.</p>
    </footer>
  )
}
