/**
 * The satin bow artwork. Every colour is a CSS variable (see "Bow cursor" in globals.css),
 * so the ribbon can be re-dyed smoothly without touching the drawing.
 */
const LOOP = 'M57 35C48 21 28 7 15 10 3 13 3 41 11 52c7 9 33 2 46-9z'

export function SatinBow() {
  return (
    <svg className="bow-art" viewBox="0 0 120 100" aria-hidden="true">
      <defs>
        <linearGradient id="bow-loop" gradientUnits="userSpaceOnUse" x1="18" y1="8" x2="34" y2="56">
          <stop offset="0" stopColor="var(--bow-hi)" /><stop offset=".42" stopColor="var(--bow-base)" /><stop offset="1" stopColor="var(--bow-shade)" />
        </linearGradient>
        <linearGradient id="bow-tail" gradientUnits="userSpaceOnUse" x1="60" y1="42" x2="60" y2="94">
          <stop offset="0" stopColor="var(--bow-shade)" /><stop offset=".38" stopColor="var(--bow-base)" /><stop offset=".66" stopColor="var(--bow-hi)" /><stop offset="1" stopColor="var(--bow-base)" />
        </linearGradient>
        <radialGradient id="bow-knot" cx=".38" cy=".28" r=".85">
          <stop offset="0" stopColor="var(--bow-hi)" /><stop offset=".5" stopColor="var(--bow-base)" /><stop offset="1" stopColor="var(--bow-shade)" />
        </radialGradient>
      </defs>
      <g stroke="var(--bow-line)" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
        <g data-bow-tails style={{ transformOrigin: '60px 42px' }}>
          <path fill="url(#bow-tail)" d="M54 42c-3 15-9 31-25 45l12-1 5 9c12-14 17-33 17-51z" />
          <path fill="url(#bow-tail)" d="M66 42c3 14 11 27 27 38l-11 2-3 10C66 81 58 63 57 44z" />
          <path fill="none" stroke="var(--bow-shine)" strokeWidth="2.4" opacity=".7" d="M54 58c-3 9-6 15-11 21M69 58c3 7 7 12 12 17" />
        </g>
        <Loop />
        <g transform="translate(120 0) scale(-1 1)"><Loop /></g>
        <path fill="url(#bow-knot)" d="M52 32c4-4 12-4 16 0 3 4 3 11 0 15-4 4-12 4-16 0-3-4-3-11 0-15z" />
        <path fill="none" stroke="var(--bow-shine)" strokeWidth="2.6" d="M55 35.5c2-2 5-2.5 8-1.8" />
      </g>
    </svg>
  )
}

const Loop = () => (
  <>
    <path fill="url(#bow-loop)" d={LOOP} />
    {/* the inside of the ribbon, seen through the loop */}
    <path fill="var(--bow-shade)" stroke="none" opacity=".42" d="M53 37C42 32 28 27 20 29c-4 3-3 11 0 14 9 1 23-1 33-5z" />
    <path fill="none" strokeWidth="1.4" opacity=".55" d="M52 36c-6-5-13-8-19-10M52 41c-7 3-13 4-20 5" />
    <path fill="none" stroke="var(--bow-shine)" strokeWidth="3.4" d="M17 16c8-1 18 5 26 11" />
    <path fill="none" stroke="var(--bow-shine)" strokeWidth="1.8" opacity=".6" d="M15 50c6 3 15 1 22-1" />
  </>
)
