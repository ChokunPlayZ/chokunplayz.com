import { useEffect, useState } from 'react'
import { useWidth } from './Snow'
import type { DayLook } from '@/data/seasonal'
import { rng } from '@/building/ink'

const CLIP = '#facc15'
const star = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const d = i % 2 ? r * 0.48 : r
    return `${i ? 'L' : 'M'}${(x + Math.cos(a) * d).toFixed(1)} ${(y + Math.sin(a) * d).toFixed(1)}`
  }).join('') + 'Z'

/** Bunting along the front of the roof, one swag every 170 px or so. */
export function RoofBunting({ look }: { look: DayLook }) {
  const [ref, width] = useWidth()
  const swags = Math.max(1, Math.round(width / 170))
  const w = width / swags
  const y = (k: number) => 2 + 36 * k * (1 - k)
  const flags = 7
  return (
    <div ref={ref} className="roof-bunting" aria-hidden="true">
      {width > 0 && (
        <svg>
          {Array.from({ length: swags }, (_, s) => (
            <g key={s} transform={`translate(${s * w} 0)`}>
              <path className="line" d={`M0 2Q${w / 2} 20 ${w} 2`} />
              {Array.from({ length: flags }, (__, i) => {
                const k = (i + 0.5) / flags
                const n = i + s * flags
                if (look === 'itsuki')
                  return (
                    <path
                      key={i}
                      d={star(k * w, y(k) + 5, 8.5)}
                      fill={n % 2 ? 'var(--spot)' : CLIP}
                    />
                  )
                const [a, b] = [(i + 0.16) / flags, (i + 0.84) / flags]
                return (
                  <path
                    key={i}
                    d={`M${a * w} ${y(a)}L${b * w} ${y(b)}L${k * w} ${y(k) + 17}Z`}
                    fill={['var(--spot)', '#fff', '#10141c'][n % 3]}
                  />
                )
              })}
            </g>
          ))}
        </svg>
      )}
    </div>
  )
}

const BALLOONS = [
  { len: 250, lean: -9, fill: '#fff' },
  { len: 235, lean: 10, fill: 'var(--spot2)' },
  { len: 300, lean: 1, fill: 'var(--spot)' },
]
const BITS = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 9) * Math.PI * 2
  return {
    '--dx': `${Math.round(Math.cos(a) * 62)}px`,
    '--dy': `${Math.round(Math.sin(a) * 46 + 34)}px`,
    '--c': ['var(--spot)', 'var(--paper)', 'var(--ink)'][i % 3],
  } as React.CSSProperties
})

function Balloon({ len, lean, fill }: (typeof BALLOONS)[number]) {
  const [popped, setPopped] = useState(false)
  return (
    <div
      className={popped ? 'balloon off' : 'balloon'}
      style={
        {
          '--len': `${len}px`,
          '--lean': `${lean}deg`,
          '--late': `${-len % 5}s`,
        } as React.CSSProperties
      }
    >
      <svg viewBox="0 0 60 80" preserveAspectRatio="xMidYMin meet">
        <path className="line" d="M30 70Q34 150 30 400" />
        <g className="skin" onClick={() => setPopped(true)}>
          <path
            d="M30 2C47 2 57 15 57 31C57 48 41 62 32 66L35 72H25L28 66C19 62 3 48 3 31C3 15 13 2 30 2Z"
            fill={fill}
          />
          <path d="M15 26Q17 15 27 12" fill="none" />
        </g>
      </svg>
      {popped && BITS.map((style, i) => <i key={i} style={style} />)}
    </div>
  )
}

/** Three balloons on the roof. Tap one and it pops. */
export function Balloons() {
  return (
    <div className="balloons" aria-hidden="true">
      {BALLOONS.map((b) => (
        <Balloon key={b.len} {...b} />
      ))}
    </div>
  )
}

const random = rng('confetti')
const PAPER = Array.from({ length: 40 }, (_, i) => ({
  '--x': `${(random() * 100).toFixed(1)}%`,
  '--dx': `${Math.round(random() * 120 - 60)}px`,
  '--t': `${(3.4 + random() * 2.6).toFixed(2)}s`,
  '--late': `${(random() * 2.4).toFixed(2)}s`,
  '--spin': `${Math.round(random() * 1400 - 700)}deg`,
  '--c': ['var(--spot)', 'var(--paper)', 'var(--ink)', 'var(--spot2)'][i % 4],
}))
/** Every piece is on the ground by then. */
const CONFETTI_MS = 8600

/** One shower of confetti when the page opens, then it's gone. */
export function Confetti({ look }: { look: DayLook }) {
  const [falling, setFalling] = useState(true)
  useEffect(() => {
    const done = setTimeout(() => setFalling(false), CONFETTI_MS)
    return () => clearTimeout(done)
  }, [])
  if (!falling) return null
  return (
    <div className="confetti" aria-hidden="true">
      {PAPER.map((style, i) => (
        <i
          key={i}
          style={
            {
              ...style,
              ...(look === 'itsuki' && {
                '--c': i % 3 ? CLIP : 'var(--spot)',
              }),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
