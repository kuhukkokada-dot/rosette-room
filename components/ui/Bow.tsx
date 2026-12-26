/** Small line-drawn ribbon used as punctuation. */
export function Bow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 44" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M29 17C21 6 9 3 6 6s-1 18 3 20 14-2 20-7M35 17C43 6 55 3 58 6s1 18-3 20-14-2-20-7M29 21c-3 8-8 15-14 20M35 21c3 8 8 15 14 20M9 12c6 1 12 3 18 6M55 12c-6 1-12 3-18 6" />
      <rect x="28" y="14" width="8" height="9" rx="2.5" />
    </svg>
  )
}
export const Lace = ({ color, flip, className = '' }: { color: string; flip?: boolean; className?: string }) => (
  <div aria-hidden="true" className={`lace ${className}`} style={{ '--lace': color, transform: flip ? 'scaleY(-1)' : undefined } as React.CSSProperties} />
)
