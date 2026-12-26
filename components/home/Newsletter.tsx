'use client'
import Image from 'next/image'
import { useId, useState } from 'react'
import { Ornament } from '@/components/ui/Ornament'
import { Arcs } from '@/components/ui/Heaven'

export function NewsletterForm({ compact }: { compact?: boolean }) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
  if (state === 'done') return <p role="status" className="font-hand text-[1.7rem] leading-tight">Sealed with a bow. Use <b>LOVELETTER</b> for 10% off.</p>
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setState(/^\S+@\S+\.\S{2,}$/.test(email) ? 'done' : 'error') }}>
      <label htmlFor={id} className={compact ? 'text-sm' : 'sr-only'}>{compact ? 'Get our love letters' : 'Email address'}</label>
      <div className="mt-1 flex">
        <input id={id} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setState('idle') }} aria-invalid={state === 'error'} aria-describedby={`${id}e`} className="field min-w-0 border-r-0" />
        <button className="btn shrink-0">Subscribe</button>
      </div>
      <p id={`${id}e`} role="alert" className="mt-1 min-h-6 text-sm">{state === 'error' && 'Enter a full email address, like you@example.com.'}</p>
    </form>
  )
}

export function Newsletter() {
  return (
    <section className="relative isolate overflow-hidden bg-powder" aria-labelledby="letters">
      <Arcs className="text-cherry/15" />
      <Image src="/images/heaven/cloud-bank.webp" alt="" width={2200} height={599} sizes="112vw" className="absolute -left-[6vw] bottom-0 h-[85%] w-[112vw] max-w-none max-md:-left-[90vw] max-md:w-[280vw]" />
      <Ornament kind="column" className="!z-0 bottom-0 left-[3vw] w-[clamp(14rem,25vw,26rem)] max-lg:hidden" />
      <Ornament kind="column" className="!z-0 bottom-0 right-[3vw] w-[clamp(14rem,25vw,26rem)] -scale-x-100 max-lg:hidden" />
      <div className="wrap relative grid place-items-center py-20 sm:py-28">
        {/* two doves perch on the letter, their ribbon tying it shut */}
        <Ornament kind="doves" sizes="22rem" className="!relative !z-10 -mb-16 w-[15rem] !opacity-100 sm:-mb-24 sm:w-[21rem]" />
        <div className="relative isolate w-full max-w-2xl overflow-clip bg-cream px-6 pb-12 pt-20 sm:pt-28 text-center shadow-[0_30px_60px_rgb(110_50_70/.28)] outline-1 outline-dashed -outline-offset-[12px] outline-rose sm:px-16">
          <Ornament kind="spray" className="-bottom-20 -left-14 w-36 sm:w-44" />
          <Ornament kind="spray" className="-right-14 -top-16 w-32 rotate-180 sm:w-44" />
          <h2 id="letters" className="text-[clamp(2.6rem,5.8vw,4.6rem)] text-cherry">Love letters, occasionally.</h2>
          <p className="mx-auto mb-6 mt-3 max-w-md prose-old">New pieces, restocks and the odd playlist. Twice a month, never more.</p>
          <div className="mx-auto max-w-md"><NewsletterForm /></div>
        </div>
      </div>
    </section>
  )
}
