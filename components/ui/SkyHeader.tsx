import Image from 'next/image'
import { Arcs } from './Heaven'

/** Painted cloud banks and arcs behind the top of a page. Sits under its content. */
export function SkyHeader({ className = 'h-[34rem]' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden bg-gradient-to-b from-[#fbe6e0] to-cream [mask-image:linear-gradient(#000_55%,transparent)] ${className}`}>
      <Image src="/images/heaven/cherubs-l.webp" alt="" width={900} height={1514} sizes="40vw" className="absolute -left-[4vw] -top-10 w-[max(34vw,15rem)] max-md:-left-32" />
      <Image src="/images/heaven/cherubs-r.webp" alt="" width={900} height={1504} sizes="40vw" className="absolute -right-[4vw] -top-10 w-[max(34vw,15rem)] max-md:-right-32" />
      <Arcs className="text-cherry/15" />
    </div>
  )
}
