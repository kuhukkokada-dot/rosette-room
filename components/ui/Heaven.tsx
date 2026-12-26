/** Fine compass arcs, the geometry a fresco painter would score into wet plaster. */
export function Arcs({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" className={`pointer-events-none absolute inset-0 size-full ${className}`}>
      <circle cx="800" cy="450" r="440" /><circle cx="800" cy="-260" r="700" /><circle cx="90" cy="900" r="640" /><circle cx="1510" cy="900" r="640" /><path d="M0 450h1600" />
    </svg>
  )
}

const star = 'M0-10C1.200-2.500 2.500-1.200 10 0 2.500 1.200 1.200 2.500 0 10-1.200 2.500-2.500 1.200-10 0-2.500-1.200-1.200-2.500 0-10Z'
/** The ring of twelve stars from Reni's painting. */
export function StarCrown({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-160 -60 320 120" fill="currentColor" className={className}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, near = (Math.sin(a) + 1) / 2
        return <g key={i} transform={`translate(${(Math.cos(a) * 138).toFixed(1)} ${(Math.sin(a) * 40).toFixed(1)}) scale(${(0.7 + near * 0.6).toFixed(2)})`}><path className="twinkle" style={{ animationDelay: `${(i * 0.37) % 2.6}s` }} d={star} /></g>
      })}
    </svg>
  )
}
