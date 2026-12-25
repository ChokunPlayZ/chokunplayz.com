import { L } from './ink'
import type { Fill, Point, Scene, Theme, View } from './ink'
import type { DayLook } from '@/data/seasonal'

/* What the building puts up on a birthday: Chokun's, or Itsuki's. */

/** Itsuki's star hair clips, the one yellow thing on her day. */
export const CLIP = '#facc15'

/** A five-pointed star, ready to fill. */
export function starPath(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  turn = 0,
) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = turn - Math.PI / 2 + (i * Math.PI) / 5
    const d = i % 2 ? r * 0.48 : r
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
  }
  c.closePath()
}

/** A steamed meat bun, `w` wide, standing on `foot`. */
export function drawBun(
  c: CanvasRenderingContext2D,
  t: Theme,
  x: number,
  foot: number,
  w: number,
  lw: number,
) {
  const h = w * 0.72
  c.lineJoin = c.lineCap = 'round'
  c.strokeStyle = t.ink
  c.lineWidth = lw
  c.beginPath()
  c.moveTo(x - w * 0.42, foot)
  c.quadraticCurveTo(x - w * 0.54, foot, x - w * 0.5, foot - h * 0.28)
  c.bezierCurveTo(
    x - w * 0.46,
    foot - h * 0.72,
    x - w * 0.2,
    foot - h * 0.86,
    x - w * 0.07,
    foot - h * 0.95,
  )
  c.quadraticCurveTo(x, foot - h * 1.06, x + w * 0.07, foot - h * 0.95)
  c.bezierCurveTo(
    x + w * 0.2,
    foot - h * 0.86,
    x + w * 0.46,
    foot - h * 0.72,
    x + w * 0.5,
    foot - h * 0.28,
  )
  c.quadraticCurveTo(x + w * 0.54, foot, x + w * 0.42, foot)
  c.closePath()
  c.fillStyle = t.hi
  c.fill()
  c.stroke()
  /* the pleats run out of the twist on top */
  c.lineWidth = lw * 0.7
  c.beginPath()
  for (const [k, down] of [
    [-2, 0.42],
    [-1, 0.56],
    [0, 0.62],
    [1, 0.56],
    [2, 0.42],
  ]) {
    c.moveTo(x + k * w * 0.02, foot - h * 0.92)
    c.quadraticCurveTo(
      x + k * w * 0.07 + w * 0.05,
      foot - h * 0.82,
      x + k * w * 0.13,
      foot - h * (1 - down * 0.62),
    )
  }
  c.stroke()
}

/** Bunting from one point to another: pennants, or star clips for Itsuki. */
export function bunting(
  S: Scene,
  look: DayLook,
  [x0, y0]: Point,
  [x1, y1]: Point,
  z: number,
  sag: number,
) {
  const at = (k: number): Point => [
    x0 + (x1 - x0) * k,
    y0 + (y1 - y0) * k - sag * 4 * k * (1 - k),
  ]
  const n = Math.max(3, Math.round((x1 - x0) / 17))
  const low = Math.min(y0, y1) - sag - 14
  S.free(x0, low, z, x1 - x0, Math.max(y0, y1) - low, 1, (v) => {
    v.pl(
      [...Array(25)].map((_, i) => [...at(i / 24), z]),
      0,
      L.c,
      1,
    )
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i + 0.5) / n)
      if (look === 'itsuki') {
        const [px, py] = v.p(x, y - 5, z)
        starPath(v.c, px, py, 6.4 * v.u * v.f(z), i % 2 ? 0.2 : -0.2)
        v.c.fillStyle = i % 2 ? v.t.spot : CLIP
        v.c.fill()
        v.line(L.m)
        continue
      }
      v.pl(
        [
          [...at((i + 0.18) / n), z],
          [...at((i + 0.82) / n), z],
          [x, y - 13, z],
        ],
        (['s', 'w', 'k'] as const)[i % 3],
        L.m,
      )
    }
  })
}

/** Bunting under the ceiling of a room, near the reader. */
export function hangBunting(S: Scene, look: DayLook, W: number, H: number) {
  const n = Math.max(1, Math.round(W / 190))
  for (let i = 0; i < n; i++)
    bunting(
      S,
      look,
      [(W * i) / n, H - 3],
      [(W * (i + 1)) / n, H - 3],
      22,
      Math.min(12, H * 0.07),
    )
}

/** A cake with candles. At `s` 1 it's 26 cm wide. */
function cake(S: Scene, x: number, y: number, z: number, s: number) {
  const tier = (at: number, r: number, h: number, icing: Fill) =>
    S.cyl(x, at, z, r, h, {
      f: 'w',
      t: icing,
      flat: 1,
      deco: (v) => {
        /* icing running down the side */
        const n = 26
        const rim = (k: number, drop: number): Point => {
          const a = (-k / n) * Math.PI
          return [x + Math.cos(a) * r, at + h - drop, z + Math.sin(a) * r]
        }
        v.pl(
          [
            ...[...Array(n + 1)].map((_, k) => rim(k, 0)),
            ...[...Array(n + 1)].map((_, k) =>
              rim(n - k, h * (0.3 + 0.17 * Math.sin(k * 1.35))),
            ),
          ],
          icing,
          L.m,
        )
      },
    })
  S.cyl(x, y, z, 15 * s, 1.2 * s, { f: 'k', t: 'w', flat: 1 })
  tier(y + 1.2 * s, 12.5 * s, 8 * s, 's')
  tier(y + 9.2 * s, 8 * s, 6.5 * s, 't')
  const top = y + 15.7 * s
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.2832 + 0.5
    const cx = x + Math.cos(a) * 5.2 * s
    const cz = z + Math.sin(a) * 5.2 * s
    S.free(cx - s, top, cz - s, 2 * s, 10 * s, 2 * s, (v) => {
      const P = v.front(cz, cx, top + 10 * s)
      P.rect(-0.6 * s, 4 * s, 1.2 * s, 6 * s, i % 2 ? 's' : 'w', L.f)
      P.poly(
        [
          [0, 0],
          [1.1 * s, 2 * s],
          [0, 3.4 * s],
          [-1.1 * s, 2 * s],
        ],
        's',
        L.f,
      )
    })
  }
}

/** A plate of meat buns, piled three high and still steaming. */
function buns(S: Scene, x: number, y: number, z: number, s: number) {
  S.cyl(x, y, z, 17 * s, 3 * s, { f: 'p', t: 'w', flat: 1 })
  S.free(
    x - 17 * s,
    y + 3 * s,
    z - 9 * s,
    34 * s,
    38 * s,
    18 * s,
    (v: View) => {
      const w = 11.5
      for (const [row, n] of [
        [0, 3],
        [1, 2],
        [2, 1],
      ])
        for (let i = 0; i < n; i++) {
          const [px, py] = v.p(
            x + (i - (n - 1) / 2) * w * 0.92 * s,
            y + (3 + row * 6.8) * s,
            z,
          )
          const k = v.u * v.f(z)
          drawBun(v.c, v.t, px, py, w * s * k, L.c * (0.5 + 0.5 * v.f(z)))
        }
      for (const i of [-1, 0, 1])
        v.pl(
          [...Array(10)].map((_, k) => [
            x + (i * 6 + Math.sin(k * 0.8 + i) * 1.3) * s,
            y + (i ? 21 : 27) * s + k * 1.5 * s,
            z,
          ]),
          0,
          L.m,
          1,
        )
    },
  )
}

/** Something to eat: birthday cake, or what Itsuki would rather have. */
export function treat(
  S: Scene,
  look: DayLook,
  x: number,
  y: number,
  z: number,
  s = 1,
) {
  ;(look === 'itsuki' ? buns : cake)(S, x, y, z, s)
}

/** A wrapped present with a bow. */
export function gift(
  S: Scene,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  f: Fill,
) {
  const ribbon: Fill = f === 's' ? 'w' : 's'
  S.box(x, y, z, w, h, w, {
    f,
    s: f === 's' ? 's' : 'b',
    t: f,
    ns: y ? 1 : 0,
    deco: (P) => {
      P.rect(w * 0.42, 0, w * 0.16, h, ribbon, L.f)
      for (const d of [-1, 1])
        P.poly(
          [
            [w / 2, 0],
            [w / 2 + d * w * 0.3, -w * 0.28],
            [w / 2 + d * w * 0.36, -w * 0.04],
          ],
          ribbon,
          L.m,
        )
    },
  })
}

/** The water tower dresses up: a party hat, or Itsuki's hair clips and cowlick. */
export function dressTower(
  S: Scene,
  look: DayLook,
  /** Middle, radius, foot and top of the tank; peak of its roof. */
  t: { x: number; z: number; r: number; y: number; top: number; peak: number },
) {
  const { x, z, r } = t
  if (look === 'birthday') {
    S.cyl(x, t.peak, z, 6, 9, { f: 's', t: 's', r2: 6 })
    return
  }
  /* cowlick: up out of the roof and over to one side */
  const lick = (w: number) =>
    [...Array(13)].map((_, i): Point => {
      const a = (i / 12) * 2.5
      return [
        x + (1 - Math.cos(a)) * r * 0.62 + w * Math.sin((a / 2.5) * Math.PI),
        t.peak + Math.sin(a) * r * 0.62,
        z,
      ]
    })
  S.free(x - 2, t.peak - 6, z - 1, r * 1.4, r * 0.8, 2, (v) =>
    v.pl([...lick(-3), ...lick(3).reverse()], 's', L.c),
  )
  S.free(x, t.y, z - r - 4, r, t.top - t.y, 2, (v) => {
    for (const [dx, dy, size, turn] of [
      [0.5, 0.62, 0.27, 0.15],
      [0.62, 0.24, 0.2, -0.25],
    ]) {
      const [px, py] = v.p(x + r * dx, t.y + (t.top - t.y) * dy, z - r - 3)
      starPath(v.c, px, py, r * size * v.u * v.f(z - r), turn)
      v.c.fillStyle = CLIP
      v.c.fill()
      v.line(L.c)
    }
  })
}
