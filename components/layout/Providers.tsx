'use client'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { gsap, lenisRef, reduced, ScrollTrigger } from '@/lib/motion'
import { intro } from '@/components/intro/seen'
import { useStore } from '@/lib/store'

export function Providers({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const locked = useStore((s) => s.bagOpen || s.searchOpen)
  const toast = useStore((s) => s.toast)

  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() => useStore.setState({ hydrated: true }))
    if (reduced()) return
    const lenis = new Lenis({ lerp: 0.12 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenisRef.current = null }
  }, [])

  useEffect(() => {
    if (locked) lenisRef.current?.stop()
    else lenisRef.current?.start()
    document.documentElement.style.overflow = locked ? 'hidden' : ''
  }, [locked])

  const settled = useRef(false)
  useEffect(() => {
    useStore.setState({ bagOpen: false, searchOpen: false })
    // The browser may restore an old scroll position on load, which is not the same as having watched it.
    if (!settled.current) intro.seen = false
    const film = intro.seen ? document.querySelector<HTMLElement>('.film') : null
    const top = film ? film.offsetTop + film.offsetHeight : 0
    lenisRef.current?.resize()
    if (lenisRef.current) lenisRef.current.scrollTo(top, { immediate: true, force: true })
    else window.scrollTo(0, top)
    const t = setTimeout(() => { settled.current = true; ScrollTrigger.refresh() }, 400)
    return () => clearTimeout(t)
  }, [path])

  return (
    <>
      {children}
      <div role="status" aria-live="polite">
        {toast && <p key={toast.id} className="toast fixed bottom-7 left-1/2 z-[85] max-w-[90vw] -translate-x-1/2 bg-cherry px-6 py-3 text-center text-cream" onAnimationEnd={() => useStore.setState({ toast: null })}>{toast.text}</p>}
      </div>
    </>
  )
}
