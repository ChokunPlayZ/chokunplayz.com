import type { Theme } from './ink'

export interface SkyPlan {
  w: number
  h: number
  night: boolean
  phone: boolean
  /** The greeting. The sky stays quiet behind it. */
  text: { x: number; y: number; w: number; h: number }
  R: () => number
}

const smooth = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** Screentone that thins out towards the roofs and around the greeting. */
function tone(x: CanvasRenderingContext2D, t: Theme, plan: SkyPlan) {
  const { w, h, night, text } = plan
  const step = 9
  x.fillStyle = t.spot
  x.globalAlpha = night ? 0.13 : 0.3
  x.beginPath()
  for (let j = 0; j * step < h; j++)
    for (let i = 0; i * step < w + step; i++) {
      const px = i * step + (j % 2 ? step / 2 : 0)
      const py = j * step
      const dx = Math.max(text.x - px, 0, px - text.x - text.w)
      const dy = Math.max(text.y - py, 0, py - text.y - text.h)
      const r =
        3.1 * (1 - smooth(0, h * 0.82, py)) * smooth(8, 130, Math.hypot(dx, dy))
      if (r < 0.35) continue
      x.moveTo(px + r, py)
      x.arc(px, py, r, 0, 7)
    }
  x.fill()
  x.globalAlpha = 1
}

/** A heap of puffs with a flat foot, `cw` wide and about `ch` high. */
function cloud(
  x: CanvasRenderingContext2D,
  t: Theme,
  R: () => number,
  cx: number,
  foot: number,
  cw: number,
  ch: number,
) {
  const n = Math.max(4, Math.round((cw / ch) * 2.2))
  const puffs = Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n
    const swell = Math.sin(Math.PI * u) ** 0.8 * (0.72 + R() * 0.4)
    const r = ch * (0.15 + 0.2 * swell)
    return {
      x: cx - cw / 2 + ch * 0.15 + u * (cw - ch * 0.3),
      y: foot - ch * 0.08 - ch * 0.52 * swell,
      r,
    }
  })
  const heap = (grow: number) => {
    x.beginPath()
    for (const p of puffs) {
      x.moveTo(p.x + p.r + grow, p.y)
      x.arc(p.x, p.y, p.r + grow, 0, 7)
      /* fills the heap down to its foot */
      x.rect(p.x - p.r * 0.8, p.y, p.r * 1.6, foot - p.y)
    }
  }
  x.save()
  x.beginPath()
  x.rect(cx - cw, foot - ch * 2, cw * 2, ch * 2)
  x.clip()
  x.fillStyle = t.ink
  heap(1.3)
  x.fill()
  x.fillStyle = t.paper
  heap(0)
  x.fill()
  /* shade along the foot, and a few curls inside */
  x.save()
  heap(0)
  x.clip()
  x.fillStyle = t.pat.a ?? t.base.a
  x.fillRect(cx - cw, foot - ch * 0.17, cw * 2, ch * 0.17)
  x.restore()
  x.strokeStyle = t.ink
  x.lineWidth = 1
  for (const p of puffs) {
    if (R() < 0.45) continue
    const from = Math.PI * (1.05 + R() * 0.25)
    x.beginPath()
    x.arc(p.x + p.r * 0.25, p.y + p.r * 0.45, p.r * 0.62, from, from + 1.3)
    x.stroke()
  }
  x.restore()
  /* the foot is a broken line that runs out on both sides */
  x.strokeStyle = t.ink
  x.lineWidth = 1.3
  x.beginPath()
  x.moveTo(cx - cw * 0.56, foot)
  x.lineTo(cx + cw * 0.3, foot)
  x.moveTo(cx + cw * 0.34, foot)
  x.lineTo(cx + cw * 0.54, foot)
  x.moveTo(cx - cw * 0.24, foot + 6)
  x.lineTo(cx + cw * 0.16, foot + 6)
  x.stroke()
}

function birds(
  x: CanvasRenderingContext2D,
  t: Theme,
  at: Array<[number, number, number]>,
) {
  x.strokeStyle = t.ink
  x.lineWidth = 1.5
  x.lineCap = 'round'
  x.beginPath()
  for (const [bx, by, s] of at) {
    x.moveTo(bx - s, by - s * 0.35)
    x.quadraticCurveTo(bx - s * 0.35, by - s * 0.55, bx, by)
    x.quadraticCurveTo(bx + s * 0.35, by - s * 0.6, bx + s, by - s * 0.45)
  }
  x.stroke()
}

function moon(
  x: CanvasRenderingContext2D,
  t: Theme,
  mx: number,
  my: number,
  r: number,
) {
  x.fillStyle = t.paper
  x.beginPath()
  x.arc(mx, my, r * 1.5, 0, 7)
  x.fill()
  x.strokeStyle = t.ink
  x.lineWidth = 1
  x.setLineDash([2, 7])
  x.beginPath()
  x.arc(mx, my, r * 1.5, 0, 7)
  x.stroke()
  x.setLineDash([])
  /* a crescent: the disc without a second disc */
  x.fillStyle = t.spot
  x.beginPath()
  x.arc(mx, my, r, 0, 7)
  x.fill()
  x.fillStyle = t.paper
  x.beginPath()
  x.arc(mx - r * 0.42, my - r * 0.16, r * 0.92, 0, 7)
  x.fill()
}

function stars(x: CanvasRenderingContext2D, t: Theme, plan: SkyPlan) {
  const { w, h, text, R } = plan
  const count = Math.max(80, Math.round((w * h) / 9000))
  x.fillStyle = t.spot
  for (let i = 0; i < count; i++) {
    const sx = R() * w
    const sy = R() ** 1.3 * h * 0.85
    const big = R() < 0.14
    const inText =
      sx > text.x - 12 &&
      sx < text.x + text.w + 12 &&
      sy > text.y - 12 &&
      sy < text.y + text.h + 12
    if (inText) continue
    x.globalAlpha = 0.45 + R() * 0.55
    x.beginPath()
    if (big) {
      const s = 3.5 + R() * 2.5
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4
        const d = k % 2 ? s * 0.24 : s
        x.lineTo(sx + Math.cos(a) * d, sy + Math.sin(a) * d)
      }
    } else x.arc(sx, sy, 0.6 + R() * 0.8, 0, 7)
    x.fill()
  }
  x.globalAlpha = 1
}

/** Clouds and birds by day, stars and a moon by night, in the neighbours' thin ink. */
export function drawSky(
  x: CanvasRenderingContext2D,
  t: Theme,
  plan: SkyPlan,
): void {
  const { w, h, night, phone, text, R } = plan
  tone(x, t, plan)
  const right = text.x + text.w
  const below = text.y + text.h
  if (phone) {
    /* the free spot beside the last line of the greeting */
    if (night) {
      stars(x, t, plan)
      moon(x, t, w * 0.82, below - 26, 21)
      cloud(x, t, R, w * 0.2, 62, 120, 34)
      return
    }
    cloud(x, t, R, w * 0.24, 66, 150, 46)
    cloud(x, t, R, w * 0.8, below + 8, 132, 44)
    birds(x, t, [
      [w * 0.52, below + 2, 7],
      [w * 0.58, below - 10, 5],
    ])
    return
  }
  const open = w - right
  if (night) {
    stars(x, t, plan)
    moon(x, t, right + open * 0.66, h * 0.24, 40)
    cloud(x, t, R, right + open * 0.36, h * 0.3, 210, 52)
    cloud(x, t, R, w - 60, h * 0.5, 260, 60)
    return
  }
  cloud(x, t, R, right + open * 0.27, h * 0.3, 300, 104)
  cloud(x, t, R, right + open * 0.72, h * 0.2, 190, 58)
  cloud(x, t, R, w - 50, h * 0.5, 330, 120)
  cloud(x, t, R, Math.max(20, text.x * 0.35), h * 0.72, 230, 76)
  birds(x, t, [
    [right + open * 0.5, h * 0.17, 11],
    [right + open * 0.535, h * 0.135, 8],
    [right + open * 0.47, h * 0.125, 7],
  ])
}
