'use client'
import { useRef, useState } from 'react'
import { gsap, reduced, useGSAP } from '@/lib/motion'

const lines = ['Something pretty is on its way ♡', 'Free shipping on orders above ₹2,499', 'Use LOVELETTER for 10% off your first order']

export function AnnouncementBar() {
  const [i, setI] = useState(0)
  const el = useRef<HTMLParagraphElement>(null)
  useGSAP(() => {
    if (reduced()) return
    gsap.fromTo(el.current, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out' })
    gsap.to(el.current, { yPercent: -110, opacity: 0, duration: 0.5, delay: 4.6, ease: 'power2.in', onComplete: () => setI((n) => (n + 1) % lines.length) })
  }, [i])
  return (
    <div className="flex h-9 items-center justify-center overflow-hidden bg-cherry px-4 text-center text-[0.84rem] text-cream">
      <p ref={el}>{lines[i]}</p>
    </div>
  )
}
