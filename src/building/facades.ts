import { Pen, View } from './ink'
import type { Point, Theme } from './ink'
import type { RoomName } from './rooms'

/* The street fronts, seen before the cut line reaches a floor. */
const FRONTS = {
  tile(
    P: Pen,
    x: number,
    y: number,
    w: number,
    h: number,
    a: number,
    b: number,
  ) {
    const s: Array<Point> = []
    for (let j = y; j < y + h; j += b) s.push([x, j, x + w, j])
    for (let j = y, i = 0; j < y + h; j += b, i++)
      for (let k = x + (i % 2 ? a / 2 : 0); k < x + w; k += a)
        s.push([k, j, k, Math.min(y + h, j + b)])
    P.segs(s, 0.45)
  },
  win(
    P: Pen,
    x: number,
    y: number,
    w: number,
    h: number,
    nx: number,
    ny: number,
    lit: boolean,
    o: { blind?: number } = {},
  ) {
    P.rect(x - 4, y - 4, w + 8, h + 8, 'w', 1.4)
    P.rect(x, y, w, h, lit ? 's' : 'k', 1.2)
    if (!lit) {
      P.poly(
        [
          [x + w * 0.12, y + h],
          [x + w * 0.42, y],
          [x + w * 0.56, y],
          [x + w * 0.26, y + h],
        ],
        'd',
        0,
      )
      P.poly(
        [
          [x + w * 0.64, y + h],
          [x + w * 0.94, y],
          [x + w * 0.97, y],
          [x + w * 0.67, y + h],
        ],
        'd',
        0,
      )
    }
    if (o.blind)
      P.segs(
        [...Array(Math.floor((h * o.blind) / 5))].map((_, i) => [
          x,
          y + i * 5,
          x + w,
          y + i * 5,
        ]),
        0.7,
        'paper',
      )
    const s: Array<Point> = []
    for (let i = 1; i < nx; i++)
      s.push([x + (w * i) / nx, y, x + (w * i) / nx, y + h])
    for (let i = 1; i < ny; i++)
      s.push([x, y + (h * i) / ny, x + w, y + (h * i) / ny])
    P.segs(s, 4.4)
    P.segs(s, 2, lit ? 'paper' : 'hi')
    P.rect(x - 8, y + h + 4, w + 16, 7, 'w', 1.2)
  },
  ac(P: Pen, x: number, y: number, s = 1) {
    P.rect(x, y, 62 * s, 46 * s, 'w', 1.4)
    P.circ(x + 24 * s, y + 23 * s, 18 * s, 'k', 1.2)
    for (let r = 4; r < 18; r += 4)
      P.circ(x + 24 * s, y + 23 * s, r * s, 0, 0.5, 0, 6.3, 'paper')
    P.segs(
      [0, 1, 2, 3, 4].map((i) => [
        x + 48 * s,
        y + (8 + i * 7) * s,
        x + 58 * s,
        y + (8 + i * 7) * s,
      ]),
      0.8,
    )
    P.segs(
      [
        [x + 6 * s, y + 46 * s, x + 6 * s, y + 54 * s],
        [x + 56 * s, y + 46 * s, x + 56 * s, y + 54 * s],
        [x - 3, y + 54 * s, x + 62 * s + 3, y + 54 * s],
      ],
      2,
    )
    P.poly(
      [
        [x + 62 * s, y + 36 * s],
        [x + 72 * s, y + 36 * s],
        [x + 72 * s, y + 100 * s],
      ],
      0,
      3.4,
      1,
    )
  },
  sign(P: Pen, str: string, x: number, y: number, px: number) {
    const w = px * 1.7,
      h = str.length * px * 1.12 + px * 0.8
    P.rect(x + 5, y + 5, w, h, 'k', 0)
    P.rect(x, y, w, h, 'w', 2.2)
    P.rect(x + 3.5, y + 3.5, w - 7, h - 7, 0, 0.7)
    P.text(str, x + w / 2, y + px * 0.4, px, { vert: 1, fill: 'spot' })
  },
}
interface Front {
  room: RoomName
  w: number
  h: number
  /** Height of the floor slab above the front. */
  slab: number
  /** The floor's Japanese name, painted on its hanging sign. */
  label: string
  /** Lamps on behind the windows. */
  lit: boolean
}
export function facade(
  { w, h, room, slab, label, lit }: Front,
  ctx: CanvasRenderingContext2D,
  t: Theme,
) {
  const P = new Pen(
      new View(ctx, t, 1, 1e9, 0, 0, 0, 0),
      (a, b) => [a, b],
      1,
      true,
    ),
    F = FRONTS,
    small = h < 330
  P.z = 0
  P.rect(0, 0, w, h, 'p', 0)
  const m = small ? 14 : 34,
    sl = slab
  if (small) {
    const win = (n: number, ny: number, o: { blind?: number }) => {
      const a = (w - m * 2) / n
      for (let i = 0; i < n; i++)
        F.win(P, m + i * a + 6, 26, a - 12, h - 70, 2, ny, lit, o)
    }
    if (room === 'about') {
      F.tile(P, 0, 0, w, h, 34, 17)
      win(3, 2, { blind: 0.3 })
    } else if (room === 'school') {
      P.segs(
        [...Array(Math.ceil(w / 10))].map((_, i) => [i * 10, 0, i * 10, h]),
        0.5,
      )
      win(4, 2, {})
      P.rect(0, h - 24, w, 10, 'c', 1)
    } else if (room === 'parts') {
      F.tile(P, 0, 0, w, h, 22, 11)
      F.win(P, m + 8, 20, w - m * 2 - 16, h - 52, 6, 1, lit)
    } else if (room === 'studio') {
      P.segs(
        [...Array(Math.ceil(w / 8))].map((_, i) => [i * 8, 0, i * 8, h]),
        0.6,
      )
      F.win(P, m + 6, 34, w - m * 2 - 12, h - 92, 3, 1, lit)
    } else if (room === 'books') {
      F.tile(P, 0, 0, w, h, 28, 28)
      win(2, 2, {})
      awning(P, 8, h - 40, w - 16, 24)
    } else if (room === 'lobby') shutter(P, 6, 14, w - 12, h - 14)
    else {
      concrete(P, w, h, 0, 84)
    }
  } else if (room === 'about') {
    F.tile(P, 0, sl, w, h - sl, 46, 23)
    F.win(P, w * 0.56, 70, w * 0.36, h - 190, 3, 3, lit, { blind: 0.4 })
    F.win(P, m, h - 190, w * 0.4, 110, 3, 1, lit)
    F.ac(P, m + 8, h - 64, 0.9)
  } else if (room === 'lab' || room === 'classroom') {
    P.segs(
      [...Array(Math.ceil(w / 12))].map((_, i) => [i * 12, sl, i * 12, 70]),
      0.5,
    )
    F.win(P, m * 0.8, 74, w - m * 1.6, h - 196, 4, 2, lit, {
      blind: room === 'lab' ? 0.5 : 0.18,
    })
    P.rect(0, h - 92, w, 26, 'c', 1)
    F.tile(P, 0, h - 66, w, 66, 24, 12)
  } else if (room === 'parts') {
    F.tile(P, 0, 0, w, h, 28, 14)
  } else if (room === 'studio') {
    P.segs(
      [...Array(Math.ceil(w / 9))].map((_, i) => [i * 9, 0, i * 9, h]),
      0.6,
    )
    P.rect(0, 118, w, 5, 'w', 1)
    F.win(P, m, 170, w - m * 2, h - 260, 4, 1, lit)
  } else if (room === 'books') {
    F.tile(P, 0, sl, w, h - sl, 40, 40)
    F.win(P, m, 66, w - m * 2, h - 190, 5, 2, lit)
    awning(P, m - 14, h - 104, w - 2 * m + 28, 32)
  } else if (room === 'lobby') {
    shutter(P, m * 0.5, 46, w - m, h - 46)
    P.rect(m * 0.5 - 6, 34, w - m + 12, 16, 'k', 1.4)
  } else if (room === 'keys') concrete(P, w, h, sl, 124)
  if (!small && room === 'parts') {
    const n = w > 600 ? 4 : 3,
      a = (w - m * 2) / n
    for (let i = 0; i < n; i++)
      i === n - 2
        ? F.ac(P, m + i * a + 20, 70)
        : F.win(P, m + i * a + 8, 40, a - 30, h - 90, 2, 2, lit)
  }
  if (sl) {
    P.rect(0, 0, w, sl, 'w', 1.4)
    P.segs([[0, sl - 6, w, sl - 6]], 0.7)
  }
  if (!small && room !== 'keys' && room !== 'lab')
    F.sign(P, label, w - 58, sl + 16, 22)
  P.rect(0, 0, w, h, 0, 2.6)
}
function awning(P: Pen, x: number, y: number, w: number, h: number) {
  P.poly(
    [
      [x, y],
      [x + w, y],
      [x + w + 8, y + h],
      [x - 8, y + h],
    ],
    'w',
    2,
  )
  for (let i = 0; i < 10; i += 2) {
    const a = w / 10,
      b = (w + 16) / 10
    P.poly(
      [
        [x + i * a, y],
        [x + (i + 1) * a, y],
        [x - 8 + (i + 1) * b, y + h],
        [x - 8 + i * b, y + h],
      ],
      's',
      1,
    )
  }
}
function shutter(P: Pen, x: number, y: number, w: number, h: number) {
  P.rect(x, y, w, h, 'w', 2)
  P.segs(
    [...Array(Math.floor((h - 8) / 9))].map((_, i) => [
      x,
      y + 8 + i * 9,
      x + w,
      y + 8 + i * 9,
    ]),
    0.9,
  )
  P.rect(x + w / 2 - 24, y + h - 24, 48, 7, 'k', 0)
}
function concrete(P: Pen, w: number, h: number, y0: number, n: number) {
  const s: Array<Point> = []
  for (let y = y0; y < h; y += n) s.push([0, y, w, y])
  for (let x = n; x < w; x += n) s.push([x, y0, x, h])
  P.segs(s, 0.8)
  for (let y = y0 + n * 0.2; y < h; y += n / 2)
    for (let x = n * 0.25; x < w; x += n / 2) P.circ(x, y, 2.2, 'k', 0)
}
