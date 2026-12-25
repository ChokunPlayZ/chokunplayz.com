import { useEffect, useRef, useState } from 'react'
import { rng } from '@/building/ink'

interface Lump {
  path: string
  tilt: string
  delay: string
  origin: string
}

/** A bank of snow `w` wide, cut into lumps that can slide off one by one. */
function snowBank(w: number, h: number, seed: string): Array<Lump> {
  const random = rng(seed)
  const n = Math.max(1, Math.round(w / 90))
  const cuts = [0]
  for (let i = 1; i < n; i++) cuts.push((w * (i + (random() - 0.5) * 0.4)) / n)
  cuts.push(w)
  return cuts.slice(1).map((b, i) => {
    const a = cuts[i]
    const width = b - a
    const humps = Math.max(2, Math.round(width / 24))
    const first = i === 0
    const end = i === n - 1
    let d = `M${a - (first ? 2 : 0)} ${h * 0.62}`
    d += `C${a - (first ? 4 : 0)} ${h * 0.3} ${a + 4} ${h * 0.24} ${a + (width / humps) * 0.4} ${h * 0.2}`
    for (let j = 1; j < humps; j++) {
      const x = a + (width * j) / humps
      const top = h * (0.04 + random() * 0.2)
      d += `S${x - 7} ${top} ${x} ${top}`
    }
    d += `S${b + (end ? 4 : 0)} ${h * 0.3} ${b + (end ? 2 : 0)} ${h * 0.62}`
    for (let j = humps - 1; j >= 0; j--) {
      const middle = a + (width * (j + 0.5)) / humps
      const left = a + (width * j) / humps - (j === 0 && first ? 2 : 0)
      d += `Q${middle} ${h * (0.66 + random() * 0.34)} ${left} ${h * 0.62}`
    }
    return {
      path: d + 'Z',
      tilt: `${(random() * 8 - 4).toFixed(1)}deg`,
      delay: `${(random() * 0.16).toFixed(2)}s`,
      origin: `${(a + b) / 2}px ${h / 2}px`,
    }
  })
}

export function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

/** Snow lying on something. Tap it and it slides off. */
export function SnowCap({
  seed,
  height = 18,
}: {
  seed: string
  height?: number
}) {
  const [ref, width] = useWidth()
  const [fallen, setFallen] = useState(false)
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={fallen ? 'snow off' : 'snow'}
      style={{ height }}
      onClick={() => setFallen(true)}
    >
      <svg>
        {width > 0 &&
          snowBank(width, height, seed + width).map((lump) => (
            <g
              key={lump.origin}
              style={
                {
                  '--tilt': lump.tilt,
                  '--delay': lump.delay,
                  transformOrigin: lump.origin,
                } as React.CSSProperties
              }
            >
              <path d={lump.path} />
            </g>
          ))}
      </svg>
    </div>
  )
}

/** Snow along the edge of the roof, in banks of about 170 px. */
export function RoofSnow() {
  const [ref, width] = useWidth()
  return (
    <div ref={ref} className="roof-snow" aria-hidden="true">
      {Array.from({ length: Math.round(width / 170) }, (_, i) => (
        <SnowCap key={i} seed={`roof ${i}`} height={26} />
      ))}
    </div>
  )
}
