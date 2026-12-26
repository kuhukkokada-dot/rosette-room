'use client'
import { Heart } from 'lucide-react'
import { useStore } from '@/lib/store'
export function WishButton({ slug, name, className = '', label }: { slug: string; name: string; className?: string; label?: boolean }) {
  const { wishlist, toggleWish, say } = useStore()
  const on = wishlist.includes(slug)
  return (
    <button type="button" aria-pressed={on} aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`} onClick={() => { toggleWish(slug); say(on ? 'Removed from your wishlist' : 'Saved to your wishlist') }}
      className={`${label ? 'btn btn-soft' : 'grid size-11 shrink-0 place-items-center text-cherry'} ${className}`}>
      <Heart key={String(on)} size={21} strokeWidth={1.4} fill={on ? 'currentColor' : 'none'} className={on ? 'animate-[look-in_.4s]' : ''} />
      {label && (on ? 'Saved' : 'Save to wishlist')}
    </button>
  )
}
