import { L, NIL, Pen, dayLook, hull } from './ink'
import { bunting, dressTower, gift, hangBunting, treat } from './party'
import type { Fill, Point, Random, Scene, View } from './ink'
import type { DayLook } from '@/data/seasonal'

export type RoomName =
  | 'roof'
  | 'terrace'
  | 'about'
  | 'lab'
  | 'school'
  | 'classroom'
  | 'parts'
  | 'studio'
  | 'books'
  | 'lobby'
  | 'keys'

/** Everything a room needs to know to be drawn, in centimetres. */
export interface RoomSize {
  W: number
  H: number
  D: number
  R: Random
  phone: boolean
  /** Where an element of the page stands in the room, so furniture can line up with it. */
  el: (
    selector: string,
  ) => { x: number; w: number; y: number; h: number } | undefined
  /** The picture of the camera on the studio's tripod. */
  camera?: HTMLImageElement
  /** The birthday to decorate for. */
  look?: DayLook
  /** Roof only: where the building starts, and how wide the lift shaft is. */
  x0?: number
  shaft?: number
}

/** How far each room reaches back, in centimetres. */
export const DEPTH: Record<RoomName, number> = {
  roof: 250,
  about: 250,
  lab: 300,
  classroom: 300,
  school: 300,
  parts: 110,
  studio: 230,
  books: 260,
  lobby: 210,
  keys: 210,
  terrace: 160,
}

/* The rooms, drawn from dimensions in centimetres. */
interface ShelfRow {
  g: Partial<Record<Fill, Array<Point>>>
  s: Array<Point>
}
function books(
  R: Random,
  w: number,
  h: number,
  min = 1.6,
  max = 4.2,
): ShelfRow {
  const g: Record<'p' | 'k' | 'a' | 'b' | 's' | 'h', Array<Point>> = {
      p: [],
      k: [],
      a: [],
      b: [],
      s: [],
      h: [],
    },
    s: Array<Point> = []
  let x = 0.6
  while (x < w - max) {
    if (R() < 0.035) {
      x += 3 + R() * 5
      continue
    }
    const run = R() < 0.45 ? (4 + R() * 7) | 0 : 1,
      t = min + R() * (max - min),
      H = h * (0.7 + R() * 0.24),
      q = R(),
      k =
        q < 0.5
          ? 'p'
          : q < 0.68
            ? 'k'
            : q < 0.8
              ? 'a'
              : q < 0.92
                ? 'b'
                : q < 0.955
                  ? 's'
                  : 'h'
    for (let i = 0; i < run && x < w - t; i++) {
      g[k].push([x, h - H, t, H])
      if (k !== 'k') {
        s.push(
          [x + t * 0.2, h - H * 0.8, x + t * 0.8, h - H * 0.8],
          [x + t * 0.2, h - H * 0.22, x + t * 0.8, h - H * 0.22],
        )
        if (R() < 0.6)
          s.push([
            x + t * 0.5,
            h - H * 0.7,
            x + t * 0.5,
            h - H * (0.35 + R() * 0.15),
          ])
      }
      x += t
    }
  }
  return { g, s }
}
const fillBooks = (P: Pen, row: ShelfRow) => {
  for (const [k, list] of Object.entries(row.g)) P.rects(list, k as Fill, L.f)
}
function shelfOn(
  P: Pen,
  w: number,
  h: number,
  data: Array<ShelfRow>,
  rows: number,
) {
  const rh = h / rows
  data.forEach((d, r) => {
    const Q = new Pen(P.v, (a, b) => P.m(a, b + r * rh + 1), P.k, P.front)
    Q.z = P.z
    Q.rect(0, 0, w, rh - 2.4, 'd', 0)
    fillBooks(Q, d)
    Q.segs(d.s, L.f * 0.8)
    P.rect(0, (r + 1) * rh - 2.2, w, 2.2, 'w', L.f)
  })
  P.rect(0, 0, w, h, 0, L.c)
}
const shelfData = (
  R: Random,
  w: number,
  rh: number,
  rows: number,
  min?: number,
  max?: number,
) => Array.from({ length: rows }, () => books(R, w, rh - 3.6, min, max))
interface ShellOptions {
  tiles?: number
  planks?: number
  check?: Fill
  wall?: Fill
  left?: Fill
  right?: Fill
  ceil?: Fill
}
/** Walls, floor and ceiling. */
function shell(v: View, W: number, H: number, D: number, o: ShellOptions = {}) {
  const T = o.tiles,
    P = o.planks
  v.pl(
    [
      [0, 0, D],
      [W, 0, D],
      [W, H, D],
      [0, H, D],
    ],
    o.wall || 'p',
    0,
  )
  v.pl(
    [
      [0, 0, 0],
      [0, H, 0],
      [0, H, D],
      [0, 0, D],
    ],
    o.left || 'a',
    L.m,
  )
  v.pl(
    [
      [W, 0, 0],
      [W, H, 0],
      [W, H, D],
      [W, 0, D],
    ],
    o.right || 'b',
    L.m,
  )
  v.pl(
    [
      [0, H, 0],
      [W, H, 0],
      [W, H, D],
      [0, H, D],
    ],
    o.ceil || 'b',
    L.m,
  )
  v.pl(
    [
      [0, 0, 0],
      [W, 0, 0],
      [W, 0, D],
      [0, 0, D],
    ],
    'w',
    L.m,
  )
  const F = v.flat(0)
  if (P) {
    const s = []
    for (let x = P; x < W; x += P) s.push([x, 0, x, D])
    F.segs(s, L.f)
    const e = []
    for (let x = 0, i = 0; x < W; x += P, i++)
      for (let z = (i * 67) % 150; z < D; z += 150)
        e.push([x, z, Math.min(W, x + P), z])
    F.segs(e, L.f)
  }
  if (T) {
    const s = []
    for (let x = T; x < W; x += T) s.push([x, 0, x, D])
    for (let z = T; z < D; z += T) s.push([0, z, W, z])
    if (o.check) {
      const q = []
      for (let i = 0; i * T < W; i++)
        for (let j = 0; j * T < D; j++)
          if ((i + j) % 2)
            q.push([
              i * T,
              j * T,
              Math.min(T, W - i * T),
              Math.min(T, D - j * T),
            ])
      F.rects(q, o.check, 0)
    }
    F.segs(s, L.f)
  }
  /* shade gathers where walls meet */
  v.pl(
    [
      [0, H, D],
      [W, H, D],
      [W, H - 10, D],
      [0, H - 10, D],
    ],
    'c',
    0,
  )
  v.pl(
    [
      [0, 0, D],
      [W, 0, D],
      [W, 8, D],
      [0, 8, D],
    ],
    'w',
    L.f,
  )
  v.pl(
    [
      [0, 8, 0],
      [0, 8, D],
    ],
    0,
    L.f,
    1,
  )
  v.pl(
    [
      [W, 8, 0],
      [W, 8, D],
    ],
    0,
    L.f,
    1,
  )
  v.pl(
    [
      [0, 0, D],
      [W, 0, D],
      [W, H, D],
      [0, H, D],
    ],
    0,
    L.c,
  )
}
function tubes(S: Scene, H: number, W: number, zs: Array<number>) {
  for (const z of zs)
    S.box(W * 0.2, H - 9, z, W * 0.6, 4, 10, {
      f: 'w',
      un: 'w',
      s: 'w',
      ns: 1,
      deco: (P, w, h) =>
        P.segs(
          [
            [4, 0, 4, h],
            [w - 4, 0, w - 4, h],
          ],
          L.f,
        ),
    })
}
function tripod(S: Scene, x: number, z: number, h: number, sp = 22) {
  for (const [a, b] of [
    [-1, -0.6],
    [1, -0.6],
    [0, 1],
  ]) {
    S.rod(
      [
        [x + a * sp, 0, z + b * sp],
        [x + a * sp * 0.5, h * 0.5, z + b * sp * 0.5],
      ],
      1.6,
    )
    S.rod(
      [
        [x + a * sp * 0.5, h * 0.5, z + b * sp * 0.5],
        [x, h, z],
      ],
      3,
      { hollow: 1 },
    )
  }
  S.rod(
    [
      [x, h * 0.42, z],
      [x, h + 6, z],
    ],
    2.4,
  )
}
function chair(S: Scene, x: number, z: number, w = 38, back = 1) {
  const y = 42,
    d = 36,
    zb = back > 0 ? z : z + d - 3
  for (const [a, b] of [
    [2, 2],
    [w - 2, 2],
    [2, d - 2],
    [w - 2, d - 2],
  ])
    S.rod(
      [
        [x + a, 0, z + b],
        [x + a, y, z + b],
      ],
      2,
    )
  S.box(x, y, z, w, 3, d, { ns: 1, t: 'p' })
  S.rod(
    [
      [x + 3, y, zb + 1],
      [x + 3, 76, zb + 1],
    ],
    2,
  )
  S.rod(
    [
      [x + w - 3, y, zb + 1],
      [x + w - 3, 76, zb + 1],
    ],
    2,
  )
  S.box(x + 1, 58, zb, w - 2, 18, 2.5, { f: 'h', ns: 1 })
}
function desk(
  S: Scene,
  x: number,
  z: number,
  w: number,
  d: number,
  h = 70,
  q: { t?: Fill; top?: (P: Pen, w: number, d: number) => void } = {},
) {
  for (const [a, b] of [
    [3, 3],
    [w - 3, 3],
    [3, d - 3],
    [w - 3, d - 3],
  ])
    S.box(x + a - 1.6, 0, z + b - 1.6, 3.2, h - 3, 3.2, {
      f: 'k',
      s: 'k',
      thin: 1,
      ns: 1,
    })
  S.box(x, h - 3, z, w, 3, d, { ns: 1, t: q.t || 'w', top: q.top, un: 'c' })
  S.back((v) => {
    const X = x
    v.pl(
      [
        [X + 4, 0, z + 4],
        [X + w + 8, 0, z + 4],
        [X + w + 8, 0, z + d],
        [X + 4, 0, z + d],
      ],
      'c',
    )
  })
}
function monitor(
  S: Scene,
  x: number,
  y: number,
  z: number,
  w = 52,
  h = 31,
  q: { back?: 0 | 1 } = {},
) {
  S.box(x + w / 2 - 10, y, z + 2, 20, 1.4, 14, {
    f: 'k',
    t: 'k',
    s: 'k',
    ns: 1,
  })
  S.box(x + w / 2 - 2.5, y, z + 8, 5, 11, 3, { f: 'k', s: 'k', ns: 1 })
  S.box(x, y + 9, z + 3, w, h, 4, {
    f: 'k',
    t: 'k',
    s: 'k',
    ns: 1,
    deco: (P) => {
      P.rect(1.6, 1.4, w - 3.2, h - 4, q.back ? 'k' : 't', 0)
      if (q.back) {
        P.segs(
          [
            [w * 0.3, h * 0.3, w * 0.7, h * 0.3],
            [w * 0.3, h * 0.36, w * 0.7, h * 0.36],
            [w * 0.3, h * 0.42, w * 0.7, h * 0.42],
          ],
          L.f,
          'paper',
        )
        return
      }
      const s = []
      for (let i = 0; i < 9; i++)
        s.push([
          5 + ((i * 5) % 7),
          4.5 + i * 2.5,
          5 + ((i * 5) % 7) + 9 + ((i * 13) % 23),
          4.5 + i * 2.5,
        ])
      P.segs(s, L.m)
      P.rect(1.6, 1.4, w - 3.2, 1.7, 'k', 0)
    },
  })
}
function pendant(
  S: Scene,
  x: number,
  H: number,
  z: number,
  drop: number,
  r = 16,
) {
  S.rod(
    [
      [x, H, z],
      [x, H - drop, z],
    ],
    1.2,
  )
  S.cyl(x, H - drop - 14, z, r, 14, { r2: 4, f: 'k', t: 'k', un: 'w' })
}
function keyShape(
  P: Pen,
  x: number,
  y: number,
  s: number,
  R: Random,
  fill: Fill = 'p',
) {
  const t = (R() * 3) | 0
  P.poly(
    t === 0
      ? [
          [x - 3 * s, y],
          [x, y - 3 * s],
          [x + 3 * s, y],
          [x + 3 * s, y + 3 * s],
          [x, y + 6 * s],
          [x - 3 * s, y + 3 * s],
        ]
      : t === 1
        ? [
            [x - 3 * s, y - 2 * s],
            [x + 3 * s, y - 2 * s],
            [x + 3 * s, y + 4 * s],
            [x - 3 * s, y + 4 * s],
          ]
        : [
            [x - 2 * s, y - 3 * s],
            [x + 2 * s, y - 3 * s],
            [x + 4 * s, y],
            [x + 3 * s, y + 4 * s],
            [x - 3 * s, y + 4 * s],
            [x - 4 * s, y],
          ],
    fill,
    L.f,
  )
  P.poly(
    [
      [x - 1 * s, y + 5 * s],
      [x + 1 * s, y + 5 * s],
      [x + 1 * s, y + 8 * s],
      [x + 1.8 * s, y + 9 * s],
      [x + 1 * s, y + 10 * s],
      [x + 1.8 * s, y + 11.4 * s],
      [x + 1 * s, y + 12.4 * s],
      [x, y + 13.6 * s],
      [x - 1 * s, y + 12.4 * s],
    ],
    fill,
    L.f,
  )
  P.circ(x, y, s * 0.9, 'k', 0)
}
function plant(S: Scene, x: number, z: number, h = 70) {
  S.cyl(x, 0, z, 11, 22, { r2: 14, f: 'p', t: 'k' })
  S.free(x - 34, 22, z - 8, 68, h, 16, (v, X) => {
    const P = v.front(z, X + 34, 22)
    for (let i = 0; i < 11; i++) {
      const a = -1.35 + i * 0.27,
        l = h * (0.72 + 0.28 * Math.sin(i * 5.1)),
        bx = Math.sin(a) * l * 0.75,
        by = -Math.cos(a * 0.8) * l,
        mx = bx * 0.35,
        my = by * 0.7,
        w = 3.4
      P.poly(
        [
          [0, 0],
          [mx - w, my],
          [bx, by],
          [mx + w, my],
        ],
        i % 3 === 0 ? 'k' : i % 3 === 1 ? 'b' : 'p',
        L.f,
      )
    }
  })
}

const ROOMS = {
  about(S: Scene, c: RoomSize) {
    const { W, H, D, R, phone, look } = c
    const sx = phone ? W * 0.57 : W * 0.71
    S.back((v) => {
      shell(v, W, H, D, { planks: 14 })
      const P = v.front(D, sx - 68, 190)
      P.rect(0, 0, 54, 96, 't', L.c)
      P.segs(
        [
          [27, 0, 27, 96],
          [0, 48, 54, 48],
        ],
        L.c,
      )
      P.segs(
        [...Array(14)].map((_, i) => [1, 2 + i * 3.2, 26, 2 + i * 3.2]),
        L.f,
      )
      P.rect(-4, 96, 62, 4, 'w', L.m)
      /* the MikroTik certificate, framed above the monitors */
      const C = v.front(D, sx - (phone ? 142 : 150), 172)
      C.rect(0, 0, 58, 42, 'k', L.c)
      C.rect(3, 3, 52, 36, 'w', L.f)
      C.text('MTCNA', 29, 14, 8.6 * v.u)
      C.segs(
        [
          [10, 23, 48, 23],
          [10, 27, 36, 27],
          [10, 32, 28, 32],
        ],
        L.f,
      )
      C.circ(45, 31, 4, 's', L.f)
      const B = v.side(0, 0, 0)
      for (let k = 0; k < 2; k++)
        shelfSide(v, B, 60, 150 + k * 42, 150, 34, sideBooks[k])
    })
    function shelfSide(
      v: View,
      B: Pen,
      z: number,
      y: number,
      len: number,
      h: number,
      row: ShelfRow,
    ) {
      const Q = new Pen(v, (a, b) => B.m(z + a, y + h - b), 0.8)
      Q.rect(0, 0, len, h, 'c', 0)
      fillBooks(Q, row)
      Q.rect(0, h, len, 3, 'w', L.m)
    }
    const sideBooks = [books(R, 148, 34, 2, 6), books(R, 148, 34, 2, 6)]
    tubes(S, H, W, [70, 185])
    /* cable tray, with the fibre in the spot color coming down to the rack */
    S.box(0, H - 26, 212, W, 3, 16, { ns: 1, f: 'w', un: 'x' })
    S.rod(
      [
        [sx + 12, H - 26, 214],
        [sx + 12, H - 40, 212],
        [sx + 18, 168, 196],
        [sx + 18, 152, 190],
      ],
      2.6,
      { col: 'spot' },
    )
    /* rack: patch panel, XikeStor, RB5009, two m720q */
    const rw = 64,
      rh = 150,
      rz = 132
    S.box(sx, 0, rz, rw, rh, 62, {
      f: 'k',
      s: 'c',
      t: 'w',
      lw: L.h,
      side: (P, d) => {
        const s = []
        for (let i = 0; i < 26; i++)
          s.push([8, 10 + i * 2.4, d - 8, 10 + i * 2.4])
        P.segs(s, L.f)
      },
      deco: (P) => {
        P.rect(3, 3, rw - 6, rh - 8, 'x', L.m)
        P.segs(
          [
            [6, 3, 6, rh - 5],
            [rw - 6, 3, rw - 6, rh - 5],
          ],
          L.c,
        )
        const u = (y: number, h: number, f: Fill = 'w') =>
            P.rect(4.5, y, rw - 9, h, f, L.c),
          led = (x: number, y: number) => P.circ(x, y, 0.8, 's', 0)
        u(8, 8)
        P.rects(
          [...Array(12)].map((_, i) => [8 + i * 4, 10.4, 2.8, 3.4]),
          'k',
          0,
        )
        u(17, 8, 'p')
        for (let i = 0; i < 12; i++) {
          if (i % 5 === 3) continue
          const x = 9.4 + i * 4
          P.poly(
            [
              [x, 13.6],
              [x + 0.6, 18 + (i % 3) * 2],
              [x + 3 - (i % 4), 24 + (i % 2) * 2],
              [x + (i % 4) * 1.5 - 1, 31.4],
            ],
            0,
            i === 4 ? 2.2 : 1.3,
            1,
            i === 4 ? 'spot' : undefined,
          )
        }
        u(28, 9)
        P.rects(
          [0, 1, 2, 3].map((i) => [9 + i * 5, 31, 3.8, 3.6]),
          'k',
          0,
        )
        P.rects(
          [
            [34, 30.6, 8, 4.2],
            [44, 30.6, 8, 4.2],
          ],
          'k',
          0,
        )
        P.rects(
          [
            [35, 31.6, 6, 2.2],
            [45, 31.6, 6, 2.2],
          ],
          'p',
          0,
        )
        led(55, 31.4)
        u(39, 9, 'k')
        P.rect(8, 41, 48, 5, 'k', L.f, 'paper')
        P.rects(
          [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [16 + i * 4, 42, 3, 3]),
          'w',
          0,
        )
        P.rect(10, 42, 4.4, 3, 'w', 0)
        led(52, 43.4)
        P.rect(4.5, 71, rw - 9, 2.4, 'w', L.m)
        for (const x of [6, 33]) {
          P.rect(x, 53, 25, 18, 'k', L.c)
          P.rect(x + 1.3, 54.3, 22.4, 15.4, 'k', L.f, 'paper')
          P.rects(
            [
              [x + 3, 57, 3, 2.2],
              [x + 3, 61, 3, 2.2],
            ],
            'w',
            0,
          )
          P.circ(x + 20.4, 66.4, 1.4, 0, L.f, 0, 6.3, 'paper')
          led(x + 20.4, 58)
          const d = []
          for (let a = 0; a < 6; a++)
            for (let b = 0; b < 6; b++)
              d.push([x + 8.4 + a * 1.7, 56.6 + b * 1.9, 0.8, 0.8])
          P.rects(d, 'w', 0)
        }
        u(80, 17, 'p')
        P.segs(
          [...Array(12)].map((_, i) => [10 + i * 4, 83, 10 + i * 4, 94]),
          L.f,
        )
        u(98, 17, 'p')
        P.segs([[8, 106, rw - 8, 106]], L.f)
        u(116, 24, 'p')
        P.circ(rw / 2, 128, 2, 'k', 0)
      },
    })
    if (!phone) {
      S.box(sx + 10, rh, 150, 40, 16, 34, {
        ns: 1,
        deco: (P) => {
          P.segs([[0, 5, 40, 5]], L.f)
          P.rect(14, 7, 12, 6, 'w', L.f)
        },
      })
    }
    /* bench */
    const dw = phone ? W * 0.52 : W * 0.6,
      dx = phone ? 6 : 14
    desk(S, dx, 64, dw, 58, 72, {
      top: (P, w) => P.rect(w * 0.3, 6, w * 0.42, 26, 'b', L.f),
    })
    monitor(S, dx + 10, 72, 96, 56, 33)
    monitor(S, dx + (phone ? 70 : 70), 72, 100, 46, 29)
    S.box(dx + 34, 72, 70, 44, 2, 14, {
      ns: 1,
      f: 'k',
      t: 'p',
      s: 'k',
      top: (P) => {
        const q = []
        for (let i = 0; i < 13; i++)
          for (let j = 0; j < 4; j++)
            q.push([1.6 + i * 3.2, 1.6 + j * 2.9, 2.4, 2.1])
        P.rects(q, 'k', 0)
      },
    })
    if (!phone) {
      S.box(dx + 132, 72, 74, 17, 11, 10, {
        ns: 1,
        f: 'k',
        s: 'k',
        t: 'k',
        deco: (P) => {
          P.circ(8.5, 5.6, 4.6, 'w', L.c)
          P.circ(8.5, 5.6, 2.6, 'k', 0)
          P.rect(11, -2.6, 4, 2.6, 'k', L.f)
        },
      })
      S.cyl(dx + 165, 72, 82, 4, 9, { f: 's', t: 'k' })
    }
    if (look) treat(S, look, dx + (phone ? 146 : dw - 14), 72, 92, 0.85)
    if (look === 'birthday') {
      const [gx, gz] = phone ? [sx + 70, 96] : [dx + 12, 82]
      gift(S, gx, 0, gz, 34, 26, 's')
      gift(S, gx + 6, 26, gz + 4, 22, 16, 'w')
    }
    S.box(dx + dw - 46, 12, 70, 38, 50, 42, {
      ns: 1,
      f: 'p',
      deco: (P, w) => {
        for (let i = 0; i < 3; i++) {
          P.rect(2, 2 + i * 16, w - 4, 14.6, 'p', L.m)
          P.segs([[w / 2 - 5, 9 + i * 16, w / 2 + 5, 9 + i * 16]], L.c)
        }
      },
    })
    /* chair */
    const cx = dx + (phone ? 66 : 78),
      cz = 34
    S.cyl(cx, 14, cz, 3, 28, { f: 'k' })
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 + 0.3
      S.rod(
        [
          [cx, 13, cz],
          [cx + Math.cos(a) * 23, 6, cz + Math.sin(a) * 19],
        ],
        3.6,
      )
      S.cyl(cx + Math.cos(a) * 23, 0, cz + Math.sin(a) * 19, 2.6, 5, {
        f: 'k',
        flat: 1,
      })
    }
    S.box(cx - 24, 42, cz - 20, 48, 7, 42, { f: 'k', s: 'k', t: 'd', ns: 1 })
    S.box(cx - 21, 58, cz - 21, 42, 44, 5, {
      f: 'x',
      s: 'k',
      t: 'k',
      ns: 1,
      lw: L.h,
      deco: (P, w, h) => P.rect(3, 3, w - 6, h - 6, 0, L.m),
    })
    if (!phone || W > 300) {
      tripod(S, W - 26, 50, 104, 20)
      S.box(W - 35, 110, 42, 18, 12, 13, {
        ns: 1,
        f: 'k',
        s: 'k',
        t: 'k',
        deco: (P) => {
          P.rect(2, 2, 10, 8, 'w', L.f)
          P.circ(15, 4, 1.3, 'p', 0)
        },
      })
    }
  },
  lab(S: Scene, c: RoomSize) {
    const { W, H, D } = c
    S.back((v) => {
      shell(v, W, H, D, { tiles: 45, ceil: 'w' })
      const s = []
      for (let x = 45; x < W; x += 45) s.push([x, 0, x, D])
      for (let z = 45; z < D; z += 45) s.push([0, z, W, z])
      v.flat(H).segs(s, L.f)
      const P = v.front(D, W / 2, H - 24),
        y = H < 190 ? 12 : 44
      P.circ(W * 0.43, 6, 9, 'w', L.c)
      P.segs(
        [
          [W * 0.43, 6, W * 0.43, 0],
          [W * 0.43, 6, W * 0.43 + 4, 8],
        ],
        L.c,
      )
      P.rect(-W * 0.38, y, W * 0.74, 62, 'w', L.c)
      P.rect(-W * 0.38, y + 62, W * 0.74, 3, 'w', L.f)
      P.segs(
        [
          [-W * 0.33, y + 14, -W * 0.1, y + 14],
          [-W * 0.33, y + 22, -W * 0.16, y + 22],
          [-W * 0.33, y + 30, -W * 0.12, y + 30],
        ],
        L.f,
      )
      P.rect(W * 0.04, y + 12, W * 0.12, 14, 't', L.f)
      P.rect(W * 0.22, y + 30, W * 0.09, 12, 'w', L.f)
      P.segs(
        [
          [W * 0.16, y + 19, W * 0.265, y + 19],
          [W * 0.265, y + 19, W * 0.265, y + 30],
        ],
        L.f,
      )
    })
    tubes(S, H, W, [60, 170])
    const n = W > 230 ? 3 : 2,
      dw = (W - 34 - (n - 1) * 22) / n
    for (let r = 2; r >= 0; r--)
      for (let i = 0; i < n; i++) {
        const x = 17 + i * (dw + 22),
          z = 46 + r * 76
        desk(S, x, z + 20, dw, 40, 68)
        monitor(S, x + dw / 2 - 21, 68, z + 36, 42, 27)
        S.box(x + dw / 2 - 15, 68, z + 24, 30, 1.6, 9, {
          f: 'k',
          ns: 1,
          t: 'd',
        })
        chair(S, x + dw / 2 - 17, z - 8, 34)
      }
  },
  school(S: Scene, c: RoomSize) {
    ROOMS.classroom(S, c, true)
    const n = 2,
      dw = 50
    for (let r = 2; r >= 0; r--)
      for (let i = 0; i < n; i++) {
        const x = 12 + i * (dw + 18),
          z = 40 + r * 72
        desk(S, x, z + 20, dw, 38, 67)
        monitor(S, x + 4, 67, z + 36, 42, 26)
        S.box(x + 10, 67, z + 24, 30, 1.6, 9, { f: 'k', ns: 1, t: 'd' })
        chair(S, x + dw / 2 - 17, z - 8, 34)
      }
  },
  classroom(S: Scene, c: RoomSize, half?: boolean) {
    const { W, H, D, look, phone } = c
    S.back((v) => {
      shell(v, W, H, D, { planks: 11, right: 'a' })
      const P = v.front(D, 14, Math.min(178, H - 14))
      P.rect(0, 0, W - 28, 84, 'k', L.c)
      P.rect(3, 3, W - 34, 78, 'k', L.f, 'paper')
      P.rect(0, 84, W - 28, 3.4, 'w', L.m)
      P.segs([[W - 60, 84, W - 48, 84]], 3, 'paper')
      if (look)
        P.text(
          look === 'itsuki' ? '祝 五月' : 'Happy birthday!',
          (W - 28) / 2,
          phone ? 58 : 38,
          (look === 'itsuki' ? 26 : Math.min(18, W * 0.07)) * v.u,
          { fill: 'paper' },
        )
      /* windows down the right wall, light on the floor */
      const B = v.side(W, 0, 0)
      const wh = Math.min(104, H - 98)
      for (let i = 0; i < 3; i++) {
        const z = 22 + i * 80
        B.rect(z, 84, 62, wh, 'w', L.c)
        B.segs(
          [
            [z + 31, 84, z + 31, 84 + wh],
            [z, 84 + wh * 0.64, z + 62, 84 + wh * 0.64],
          ],
          L.m,
        )
        B.poly(
          [
            [z + 4, 96],
            [z + 22, 140],
            [z + 26, 140],
            [z + 8, 96],
          ],
          'b',
          0,
        )
      }
    })
    tubes(S, H, W, [60, 170])
    const n = half ? 2 : W > 230 ? 4 : 3,
      dw = half ? 50 : Math.min(54, (W - 30 - (n - 1) * 16) / n),
      g = half ? 18 : (W - n * dw) / (n + 1)
    for (let r = 2; r >= 0; r--)
      for (let i = 0; i < n; i++) {
        const x = half ? W - 24 - (2 - i) * (dw + 18) + 18 : g + i * (dw + g),
          z = 42 + r * 70
        S.box(x + 3, 54, z + 22, dw - 6, 10, 34, {
          ns: 1,
          f: 'k',
          s: 'c',
          un: 'd',
        })
        desk(S, x, z + 20, dw, 38, 67)
        chair(S, x + dw / 2 - 17, z - 8, 34)
        if ((r + i * 2) % 3 === 0)
          S.box(x + dw * 0.3, 67, z + 30, 16, 3, 12, {
            ns: 1,
            f: 'p',
            t: i % 2 ? 's' : 'w',
          })
      }
  },
  parts(S: Scene, c: RoomSize) {
    const { W, H, D, R, phone } = c,
      sd = shelfData(R, D - 8, 24, 3, 5, 12)
    S.back((v) => {
      shell(v, W, H, D, {})
      for (const x of [0, W]) {
        const B = v.side(x, 0, 0)
        for (let r = 0; r < Math.ceil(H / 30); r++) {
          const d = sd[r % 3],
            y = 2 + r * 30
          const Q = new Pen(v, (a, b) => B.m(4 + a, y + 25 - b), 0.8)
          if (B === NIL) continue
          Q.rect(0, 0, D - 8, 25, 'd', 0)
          for (const [k, list] of Object.entries(d.g))
            Q.rects(list, k === 'k' ? 'c' : (k as Fill), L.f)
          Q.rect(0, 24, D - 8, 3, 'w', L.m)
        }
      }
      const n = Math.floor(W / 12),
        dr: Array<Point> = [],
        kn: Array<Point> = [],
        bl: Array<Point> = []
      for (let i = 0; i < n; i++)
        for (let j = 0; j < Math.floor((H - 10) / 9); j++) {
          ;((i * 7 + j * 5) % 23 === 0 ? bl : dr).push([
            i * 12 + 1,
            j * 9,
            10.4,
            7.6,
          ])
          kn.push([i * 12 + 4.6, j * 9 + 4.2, 3.2, 1.3])
        }
      const P = v.front(D, (W - n * 12) / 2, H - 6)
      P.rects(dr, 'w', L.f)
      P.rects(bl, 's', L.f)
      P.rects(kn, 'k', 0)
    })
    const t = 0
    let x = phone ? 6 : 14
    S.box(x, t, 24, 78, 27, 20, {
      deco: (P, w, h) => {
        P.segs([[2, h * 0.66, w - 2, h * 0.66]], L.m)
        P.rect(3, h * 0.72, w - 6, h * 0.17, 'k', L.f)
        P.segs([[5, h * 0.8, w - 5, h * 0.8]], L.f, 'paper')
        P.circ(w - 7, h * 0.5, 1.1, 's', 0)
        P.segs([[5, 4, w * 0.4, 4]], L.f)
      },
    })
    x += 88
    const bx = x
    S.box(bx, t, 20, 48, 4, 26, { f: 'k', t: 'x' })
    S.box(bx, t + 4, 30, 48, 30, 3, {
      ns: 1,
      f: 'c',
      deco: (P, w, h) => {
        P.rect(0, 0, w, h, 'p', L.c)
        for (const a of [0.28, 0.72]) {
          P.rect(w * a - 9, h * 0.5 - 9, 18, 18, 'k', L.m)
          P.circ(w * a, h * 0.5, 8, 'w', L.m)
          P.circ(w * a, h * 0.5, 2.4, 'k', 0)
          for (let i = 0; i < 7; i++) {
            const t = i * 0.8976
            P.poly(
              [
                [w * a + Math.cos(t) * 2.4, h * 0.5 + Math.sin(t) * 2.4],
                [
                  w * a + Math.cos(t + 0.5) * 5.6,
                  h * 0.5 + Math.sin(t + 0.5) * 5.6,
                ],
                [
                  w * a + Math.cos(t + 0.75) * 7.6,
                  h * 0.5 + Math.sin(t + 0.75) * 7.6,
                ],
              ],
              0,
              L.m,
              1,
            )
          }
        }
      },
    })
    x += 60
    S.box(x, t, 26, 30, 44, 2.4, {
      ns: 1,
      f: 'k',
      s: 'k',
      deco: (P, w, h) => {
        P.rect(5, 2, 20, 17, 'w', L.m)
        P.poly(
          [
            [7, 4],
            [7, 8],
            [10, 8],
            [10, 4],
            [13, 4],
            [13, 8],
            [16, 8],
            [16, 4],
            [19, 4],
            [19, 8],
            [22, 8],
          ],
          0,
          L.c,
          1,
        )
        P.rect(8, 10, 14, 7.4, 'p', L.f)
        const p = []
        for (let i = 0; i < 13; i++)
          p.push([1.2, 3 + i * 3.1, 1.8, 1.8], [w - 3, 3 + i * 3.1, 1.8, 1.8])
        P.rects(p, 'w', 0)
        P.rect(11, h - 5, 8, 5, 'w', L.m)
        P.rect(7, h - 12, 4, 4, 's', 0)
        P.rect(19, h - 12, 4, 4, 'w', 0)
        P.rect(12, 24, 6, 6, 'k', L.f, 'paper')
      },
    })
    S.rod(
      [
        [bx + 44, t + 8, 26],
        [x - 3, t + 2, 18],
        [x + 15, t + 1, 20],
        [x + 15, t + 6, 25],
      ],
      1.8,
      { col: 'spot' },
    )
    x += 44
    for (let i = 0; i < 3; i++)
      S.cyl(x + 13 + i * 27, t, 40, 12, 20 + i * 5, {
        f: i === 1 ? 'k' : 'p',
        t: 'w',
        top: (P) => P.circ(0, 0, 4, 'k', 0),
      })
    x += 88
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < Math.floor((W - x - 6) / 17); i++)
        S.box(x + i * 17, t + j * 13, 26, 16, 12, 22, {
          ns: j === 1,
          f: j ? 'p' : 'a',
          deco: (P, w) => {
            P.rect(2, 6, w - 4, 4, 'w', L.f)
            P.rect(1, 0, w - 2, 3, 'k', 0)
          },
        })
    const n = phone ? 5 : 13
    for (let i = 0; i < n; i++) {
      const X = (W * (i + 0.6)) / n,
        l = 10 + R() * 16,
        z = 70 + R() * 20
      S.free(X - 7, H - l - 8, z, 14, l + 8, 1, (v, x) => {
        const P = v.front(z, x, H)
        P.segs([[7, 0, 7, 8]], L.f)
        P.rect(0, 8, 14, l, i % 4 === 2 ? 'k' : 'w', L.m)
        const s = []
        for (let y = 11; y < l + 5; y += 5.6)
          s.push([3, y, 3.4, 3.2], [8, y, 3.4, 3.2])
        P.rects(s, i % 4 === 2 ? 'w' : 'c', L.f)
      })
    }
  },
  /* a roll of white paper from the ceiling, my camera on its tripod in front of it, lights around */
  studio(S: Scene, c: RoomSize) {
    const { W, H, D, phone, camera, look } = c,
      cx = W * (phone ? 0.68 : 0.62),
      bw = phone ? W * 0.5 : W * 0.4,
      bx = cx - bw / 2,
      bh = H - 34,
      r = D - 26
    S.back((v) => {
      shell(v, W, H, D, { planks: 16, wall: 'a' })
    })
    S.box(0, H - 13, 70, W, 3, 4, { ns: 1, f: 'k', un: 'k', thin: 1 })
    const n = phone ? 3 : 6
    for (let i = 0; i < n; i++)
      S.cyl((W * (i + 0.5)) / n, H - 31, 72, 5, 16, {
        r2: 3.6,
        f: 'k',
        t: 'k',
        un: 'w',
      })
    S.free(bx - 14, 0, 90, bw + 28, bh + 10, D - 90, (v, X) => {
      const x = X + 14,
        /* the paper's profile: down the wall, round the bend, out over the floor */
        pr: Array<Point> = [
          [bh, r],
          [34, r],
          [18, r - 4],
          [8, r - 13],
          [2, r - 27],
          [0, r - 44],
          [0, 92],
        ]
      for (const px of [X + 4, x + bw + 10])
        v.pl(
          [
            [px, 0, r + 8],
            [px, bh + 6, r + 8],
          ],
          0,
          3,
          1,
        )
      v.pl(
        [
          ...pr.map((p) => [x, ...p]),
          ...[...pr].reverse().map((p) => [x + bw, ...p]),
        ],
        'w',
        L.h,
      )
      v.pl(
        [
          [x, 0, r - 44],
          [x, 2, r - 27],
          [x, 8, r - 13],
          [x + bw, 8, r - 13],
          [x + bw, 2, r - 27],
          [x + bw, 0, r - 44],
        ],
        'a',
        0,
      )
      v.front(r, X + 2, bh + 8).rect(0, 0, bw + 24, 8, 'p', L.c)
    })
    /* today's model, waiting in front of the backdrop */
    if (look) treat(S, look, bx + bw * 0.12, 0, 62, 1.5)
    /* the tripod with the camera; drawn larger than life, like everything a manga is fond of */
    const z = 58,
      size = phone ? 78 : 84,
      top = phone ? 92 : 96
    S.back((v) => {
      v.pl(
        [
          [cx - 20, 0, z - 14],
          [cx + 34, 0, z - 10],
          [cx + 40, 0, z + 34],
          [cx - 6, 0, z + 30],
        ],
        'c',
        0,
      )
    })
    tripod(S, cx, z, top - 9, phone ? 20 : 28)
    S.cyl(cx, top - 9, z, 2.4, 6, { f: 'k', t: 'k' })
    S.box(cx - 9, top - 3, z - 6, 18, 2.6, 12, {
      ns: 1,
      f: 'w',
      s: 'k',
      t: 'd',
    })
    S.rod(
      [
        [cx, top - 6, z - 2],
        [cx + 17, top - 19, z - 8],
      ],
      2.6,
    )
    if (camera) {
      const h = (size * camera.naturalHeight) / camera.naturalWidth
      S.free(cx - size * 0.45, top, z - 5, size, h, 10, (v, X) => {
        const f = v.f(z) * v.u,
          [x, y] = v.p(X, top - h * 0.24 + h, z)
        v.c.drawImage(camera, x, y, size * f, h * f)
      })
    }
    /* softbox on its stand, seen from behind */
    const lx = phone ? W * 1.02 : W * 0.93,
      lz = 96,
      ly = phone ? 170 : 164
    tripod(S, lx, lz, ly - 6, 20)
    S.free(lx - 34, ly - 34, lz - 6, 60, 58, 30, (v, X) => {
      const P = v.front(lz, X, ly + 24)
      P.poly(
        [
          [4, 8],
          [52, 0],
          [58, 46],
          [12, 56],
        ],
        'k',
        L.h,
      )
      P.poly(
        [
          [22, 22],
          [36, 19],
          [38, 32],
          [25, 35],
        ],
        'p',
        L.c,
      )
      P.segs(
        [
          [4, 8, 22, 22],
          [52, 0, 36, 19],
          [58, 46, 38, 32],
          [12, 56, 25, 35],
        ],
        L.m,
        'paper',
      )
      P.poly(
        [
          [4, 8],
          [0, 11],
          [8, 59],
          [12, 56],
        ],
        's',
        L.m,
      )
    })
    /* spare rolls of paper in the corner, a flight case */
    for (let i = 0; i < (phone ? 2 : 4); i++)
      S.cyl(
        (phone ? 6 : 12) + i * 9,
        0,
        D - 16 - (i % 2) * 10,
        4,
        130 + i * 16 - (i % 2) * 24,
        { f: i === 1 ? 's' : i === 2 ? 'k' : 'p' },
      )
    if (!phone)
      S.box(W * 0.16, 0, 54, 56, 34, 34, {
        f: 'p',
        deco: (P, w, h) => {
          P.rect(3, 3, w - 6, h - 6, 0, L.m)
          P.rect(w / 2 - 7, h / 2 - 3, 14, 6, 'k', 0)
        },
      })
  },
  books(S: Scene, c: RoomSize) {
    const { W, H, D, R, phone, el } = c,
      q = el('.rack')
    const bay = 62,
      n = Math.ceil(W / bay),
      bw = W / n,
      rows = phone ? 5 : 6,
      rh = Math.min(36, (Math.min(H, 236) - 10) / rows),
      sh = rows * rh
    const back = Array.from({ length: n }, () =>
        shelfData(R, bw - 5, rh, rows),
      ),
      sl = shelfData(R, D - 34, rh, rows),
      sr = shelfData(R, D - 34, rh, rows)
    S.back((v) => {
      shell(v, W, H, D, { tiles: 36, check: 'b' })
      for (const [x, d] of [
        [0, sl],
        [W, sr],
      ] as const) {
        const B = v.side(x, 0, 0)
        if (B === NIL) continue
        const Q = new Pen(v, (a, b) => B.m(5 + a, sh + 2 - b), 0.9)
        shelfOn(Q, D - 34, sh, d, rows)
        const s = []
        for (let z = 60; z < D - 40; z += 60) s.push([z, 0, z, sh])
        Q.segs(s, 4)
        Q.segs(s, 2.4, 'hi')
      }
    })
    for (let i = 0; i < n; i++)
      S.box(i * bw, 0, D - 26, bw, sh + 4, 25, {
        ns: 1,
        f: 'w',
        thin: 1,
        deco: (P) => {
          const Q = new Pen(P.v, (a, b) => P.m(a + 2.5, b + 3), P.k, P.front)
          Q.z = P.z
          shelfOn(Q, bw - 5, sh, back[i], rows)
        },
      })
    pendant(S, W * 0.34, H, 120, phone ? 14 : 34)
    pendant(S, W * 0.7, H, 120, phone ? 14 : 34)
    /* rack body, then the table of new books */
    if (q && !phone)
      S.box(q.x, q.y, 2, q.w, q.h, 26, {
        ns: 1,
        f: 'w',
        t: 'p',
        s: 'b',
        lw: L.h,
      })
    const tables = phone ? [[W * 0.5, 64, W * 0.36]] : [[W * 0.6, 72, W * 0.29]]
    for (const [x, z, w] of tables) {
      S.box(x, 0, z, w, 50, 62, {
        f: 'w',
        s: 'b',
        deco: (P, w, h) => {
          P.rect(4, 8, w - 8, h - 14, 0, L.m)
          P.segs(
            [...Array(Math.floor(w / 9))].map((_, i) => [
              9 + i * 9,
              8,
              9 + i * 9,
              h - 6,
            ]),
            L.f,
          )
        },
      })
      const nx = Math.floor((w - 6) / 17)
      for (let j = 1; j >= 0; j--)
        for (let i = 0; i < nx; i++) {
          const k = (3 + R() * 7) | 0,
            t = 1.9,
            f = (['w', 'b', 'k', 'w', 's', 'h', 'a'] as const)[
              (i * 3 + j * 2) % 7
            ]
          S.box(x + 5 + i * 17, 50, z + 5 + j * 27, 13.6, k * t, 21, {
            ns: 1,
            thin: 1,
            t: f,
            s: 'w',
            f: 'w',
            deco: (P, w) =>
              P.segs(
                [...Array(k)].map((_, a) => [0, a * t, w, a * t]),
                L.f,
              ),
            top: (P, w, d) => {
              P.rect(2, 2.4, w - 4, d * 0.2, f === 'k' ? 'w' : 'k', 0)
              P.circ(w / 2, d * 0.62, w * 0.24, f === 'w' ? 'b' : 'w', L.f)
            },
          })
        }
    }
    /* ladder leaning on the far shelf */
    const lx = phone ? W * 0.3 : W * 0.52
    S.rod(
      [
        [lx, 0, D - 74],
        [lx, 150, D - 29],
      ],
      3.4,
      { hollow: 1 },
    )
    S.rod(
      [
        [lx + 30, 0, D - 74],
        [lx + 30, 150, D - 29],
      ],
      3.4,
      { hollow: 1 },
    )
    for (let i = 1; i < 7; i++)
      S.rod(
        [
          [lx, i * 22, D - 74 + i * 6.6],
          [lx + 30, i * 22, D - 74 + i * 6.6],
        ],
        2.4,
      )
    if (!phone)
      S.free(W * 0.6, H - 66, 64, 64, 30, 1, (v, X) => {
        const P = v.front(64, X, H - 34)
        P.segs(
          [
            [8, -34, 8, 0],
            [56, -34, 56, 0],
          ],
          L.f,
        )
        P.rect(0, 0, 64, 24, 'k', L.c)
        P.text('新刊', 32, 12, 24, { fill: 'paper' })
      })
  },
  lobby(S: Scene, c: RoomSize) {
    const { W, H, D, phone, el, look } = c,
      q = phone ? undefined : el('.post'),
      x0 = phone ? 4 : 12,
      w = phone ? W - 8 : Math.min(196, (q ? q.x : W) - 26),
      X = (k: number) => x0 + w * k
    S.back((v) => {
      shell(v, W, H, D, { tiles: 26, left: 'w', right: 'a' })
      const B = v.side(0),
        s = [],
        t = []
      for (let y = 12; y < H; y += 12) s.push([0, y, D, y])
      for (let z = 0; z < D; z += 20)
        for (let y = 0; y < H; y += 24)
          t.push(
            [z, y, z, Math.min(H, y + 12)],
            [z + 10, Math.min(H, y + 12), z + 10, Math.min(H, y + 24)],
          )
      B.segs(s, L.f)
      B.segs(t, L.f)
      const P = v.front(D, 0, H),
        a = []
      for (let i = 0; i * 13 < W; i++)
        for (let j = 0; j * 13 < H - 70; j++) a.push([i * 13, j * 13, 13, 13])
      P.rects(a, 'w', L.f)
      P.rect(0, H - 72, W, 8, 'k', 0)
      /* extractor hood and a shelf of bowls on the back wall */
      P.poly(
        [
          [X(0.2), 24],
          [X(0.62), 24],
          [X(0.7), 58],
          [X(0.12), 58],
        ],
        'h',
        L.c,
      )
      P.rect(X(0.12), 58, w * 0.58, 6, 'k', L.m)
      P.rect(X(0.34), 0, w * 0.14, 24, 'p', L.c)
      P.rect(X(0.74), 62, w * 0.24, 3, 'k', 0)
      for (let i = 0; i < 2; i++)
        for (let k = 0; k < 4; k++) {
          const bx = X(0.77) + i * w * 0.11
          P.poly(
            [
              [bx, 57 - k * 4],
              [bx + w * 0.095, 57 - k * 4],
              [bx + w * 0.075, 61.5 - k * 4],
              [bx + w * 0.02, 61.5 - k * 4],
            ],
            k % 2 ? 's' : 'w',
            L.f,
          )
        }
    })
    if (q)
      S.box(q.x, q.y, 2, q.w, q.h, 30, {
        ns: 1,
        f: 'k',
        t: 'w',
        s: 'b',
        lw: L.h,
      })
    /* stove with two stock pots */
    S.box(X(0.1), 0, D - 64, w * 0.62, 70, 42, { f: 'c', s: 'k', t: 'k' })
    for (const [a, r, h] of [
      [0.26, 17, 34],
      [0.55, 14, 26],
    ]) {
      S.cyl(X(a), 70, D - 42, r, h, { f: 'p', t: 't' })
      S.cyl(X(a), 70 + h, D - 42, r + 1.5, 2, { f: 'k', t: 't' })
      S.rod(
        [
          [X(a) + 4, 70 + h - 8, D - 46],
          [X(a) + r + 6, 70 + h + 22, D - 50],
        ],
        2.4,
      )
    }
    /* counter */
    const cz = 84,
      ch = 76
    S.box(x0, 0, cz, w, ch, 36, {
      f: 'w',
      s: 'b',
      t: 'p',
      lw: L.h,
      deco: (P, a, h) => {
        P.rect(0, 0, a, 5, 'k', 0)
        P.segs(
          [...Array(Math.floor(a / 10))].map((_, i) => [
            i * 10 + 5,
            9,
            i * 10 + 5,
            h - 9,
          ]),
          L.f,
        )
        P.rect(0, h - 9, a, 9, 'd', L.m)
      },
    })
    /* the bowl */
    const bowl = (cx: number, s: number) => {
      S.free(cx - 17 * s, ch, cz + 4, 34 * s, 17 * s, 28, (v, X) => {
        const x = X + 17 * s,
          z = cz + 18,
          y = ch + 14 * s,
          rg = (yy: number, r: number) =>
            [...Array(28)].map((_, i) => {
              const t = (i / 28) * 6.2832
              return [x + Math.cos(t) * r, yy, z + Math.sin(t) * r * 0.8]
            }),
          c = v.c,
          go = (pts: Array<Point>) => {
            c.beginPath()
            pts.forEach(([px, py], i) =>
              i ? c.lineTo(px, py) : c.moveTo(px, py),
            )
            c.closePath()
          }
        go(
          hull(
            [...rg(ch, 7 * s), ...rg(ch + 5 * s, 13 * s), ...rg(y, 16 * s)].map(
              (p) => v.p(p[0], p[1], p[2]),
            ),
          ),
        )
        v.paint('s')
        v.line(2)
        v.pl(rg(y, 16 * s), 'w', 1.4)
        v.pl(rg(y - 0.6, 13.6 * s), 't', 0.9)
        const F = v.flat(y, x, z)
        for (let i = 0; i < 5; i++)
          F.poly(
            [...Array(9)].map((_, k) => [
              -10 * s + k * 1.4 * s,
              (-4 + i * 2.2 + Math.sin(k * 1.1 + i) * 1.1) * s,
            ]),
            0,
            0.8,
            1,
          )
        F.circ(-3 * s, -5.5 * s, 4 * s, 'p', 1)
        F.circ(-3 * s, -5.5 * s, 2.2 * s, 'c', 0.6)
        F.circ(6 * s, 2.6 * s, 3.4 * s, 'w', 1)
        F.circ(6 * s, 2.6 * s, 1.7 * s, 'k', 0)
        v.pl(
          [
            [x + 5 * s, y - 1, z + 7 * s],
            [x + 13 * s, y - 1, z + 4 * s],
            [x + 15 * s, y + 9 * s, z + 6 * s],
            [x + 7 * s, y + 10 * s, z + 9 * s],
          ],
          'k',
          1,
        )
        v.pl(
          [
            [x - 15 * s, y + 1, z - 3 * s],
            [x + 4 * s, y + 3.4 * s, z - 11 * s],
          ],
          0,
          2.6,
          1,
        )
        v.pl(
          [
            [x - 14 * s, y + 1, z],
            [x + 5 * s, y + 3.4 * s, z - 8 * s],
          ],
          0,
          2.6,
          1,
        )
      })
      for (let i = 0; i < 3; i++)
        S.rod(
          [...Array(12)].map((_, k) => [
            cx - 7 * s + i * 7 * s + Math.sin(k * 0.75 + i) * 2.4 * s,
            ch + 19 * s + k * 2.6 * s,
            cz + 18,
          ]),
          1.2,
        )
    }
    bowl(X(0.42), phone ? 1.25 : 1.15)
    if (look)
      treat(S, look, X(phone ? 0.13 : 0.16), ch, cz + 17, phone ? 0.9 : 1)
    S.cyl(X(0.72), ch, cz + 16, 3.4, 13, { f: 'k', t: 's' })
    S.cyl(X(0.79), ch, cz + 16, 3, 10, { f: 'p', t: 'k' })
    S.cyl(X(0.9), ch, cz + 18, 5, 12, { f: 'w', t: 'k' })
    for (let i = 0; i < 4; i++)
      S.rod(
        [
          [X(0.9) - 3 + i * 2, ch + 12, cz + 18],
          [X(0.9) - 5 + i * 3.2, ch + 24, cz + 17],
        ],
        1.6,
      )
    /* short curtain, lantern, stools */
    const ny = H - (phone ? 20 : 34),
      nh = phone ? 38 : 44,
      nw = w / 4
    S.rod(
      [
        [x0 - 3, ny + 2, 62],
        [x0 + w + 3, ny + 2, 62],
      ],
      3.4,
    )
    S.free(x0, ny - nh, 60, w, nh, 3, (v, x) => {
      const P = v.front(60, x, ny)
      ;[...(look === 'itsuki' ? 'にくまん' : 'らーめん')].forEach((k, i) => {
        const a = i * nw,
          s = i % 2 ? 2 : 0
        P.poly(
          [
            [a + 1.5, 0],
            [a + nw - 1.5, 0],
            [a + nw - 2.5, nh * 0.5],
            [a + nw - 1, nh - s],
            [a + nw * 0.5, nh - 3 + s],
            [a + 1, nh - 1],
            [a + 2.4, nh * 0.5],
          ],
          's',
          L.c,
        )
        P.segs(
          [
            [a + nw * 0.3, 2, a + nw * 0.28, nh * 0.24],
            [a + nw * 0.72, 2, a + nw * 0.74, nh * 0.3],
          ],
          L.f,
        )
        P.text(k, a + nw / 2, nh * 0.52, phone ? 17 : 27)
      })
    })
    const lz = 48,
      lx = x0 + w - 13,
      ly = ny - nh - (phone ? 34 : 40)
    S.rod(
      [
        [lx, ny + 2, 62],
        [lx, ly + 32, lz],
      ],
      1,
    )
    S.cyl(lx, ly, lz, 8, 4, { r2: 11, f: 'w', flat: 1 })
    S.cyl(lx, ly + 4, lz, 11, 20, {
      r2: 11,
      f: 'w',
      deco: (v) => {
        for (let i = 1; i < 6; i++) {
          const a = []
          for (let k = 0; k <= 12; k++) {
            const t = (-k / 12) * Math.PI,
              p = [
                lx + Math.cos(t) * 11,
                ly + 4 + i * 3.4,
                lz + Math.sin(t) * 11,
              ]
            a.push(p)
          }
          v.pl(a, 0, 0.7, 1)
        }
      },
    })
    S.cyl(lx, ly + 24, lz, 11, 4, { r2: 8, f: 'w', flat: 1 })
    S.cyl(lx, ly + 28, lz, 5, 3, { f: 'k', t: 'k' })
    S.cyl(lx, ly - 3, lz, 5, 3, { f: 'k', t: 'k' })
    const n = phone ? 3 : 4
    for (let i = 0; i < n; i++) {
      const x = X((i + 0.5) / n),
        z = 44
      S.cyl(x, 0, z, 11, 3, { r2: 9, f: 'k', t: 'k' })
      S.cyl(x, 3, z, 2, 42, { f: 'p' })
      S.cyl(x, 45, z, 13, 6, { f: i % 2 ? 's' : 'k', t: 't' })
    }
  },
  keys(S: Scene, c: RoomSize) {
    const { W, H, D, R } = c
    const seed: Array<number> = []
    const x0 = W * 0.36,
      ww = W - x0 - 8,
      top = H - 14,
      nx = Math.floor(ww / 8.6),
      ny = 5
    for (let i = 0; i < nx * ny; i++) seed.push(R())
    S.back((v) => {
      shell(v, W, H, D, { tiles: 40, wall: 'w', left: 'b' })
      const P = v.front(D, x0, top)
      P.rect(-3, -7, ww + 4, ny * 16 + 8, 'c', L.c)
      let k = 0
      const r = () => {
        k = (k * 7 + 3) % 11
        return k / 11
      }
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const s = seed[j * nx + i]
          if (s < 0.07) continue
          k = Math.floor(s * 11)
          keyShape(
            P,
            5 + i * 8.6,
            j * 16,
            0.95,
            r,
            s > 0.96 ? 's' : s > 0.84 ? 'k' : 'w',
          )
        }
    })
    pendant(S, W * 0.55, H, 90, 0, 20)
    /* counter */
    const cx = W * 0.03,
      cw = W - cx * 2
    S.box(cx, 0, 60, cw, 78, 46, {
      f: 'w',
      s: 'b',
      lw: L.h,
      deco: (P, w, h) => {
        P.rect(0, 0, w, 4, 'k', 0)
        const n = Math.max(2, Math.round(w / 62)),
          a = w / n
        for (let i = 0; i < n; i++) {
          P.rect(i * a + 4, 10, a - 8, h - 18, i % 2 ? 'h' : 'p', L.m)
          P.rect(i * a + 8, 14, a - 16, h - 26, 0, L.f)
        }
      },
    })
    const y = 78,
      kx = W * 0.3,
      z = 66
    /* key-cutting machine: bed, two vises, wheel, motor */
    S.box(kx, y, z, 86, 8, 34, { ns: 1, f: 'k', s: 'k', t: 'd' })
    S.box(kx + 46, y + 8, z + 10, 36, 27, 22, {
      ns: 1,
      f: 'p',
      s: 'c',
      deco: (P, w) => {
        P.segs(
          [...Array(6)].map((_, i) => [w - 15, 5 + i * 3, w - 3, 5 + i * 3]),
          L.m,
        )
        P.circ(8, 8, 2.8, 's', L.m)
        P.rect(5, 16, 6, 4, 'k', 0)
      },
    })
    S.free(kx + 6, y + 8, z, 42, 32, 20, (v, X) => {
      const P = v.front(z + 4, X, y + 40)
      P.rect(10, 14, 30, 5, 'k', L.f)
      P.circ(12, 16, 9.5, 'w', L.c)
      const s = []
      for (let i = 0; i < 26; i++) {
        const t = i * 0.2417
        s.push([
          12 + Math.cos(t) * 7.4,
          16 + Math.sin(t) * 7.4,
          12 + Math.cos(t + 0.18) * 9.5,
          16 + Math.sin(t + 0.18) * 9.5,
        ])
      }
      P.segs(s, L.f)
      P.circ(12, 16, 2.4, 'k', 0)
      P.rect(0, 26, 16, 6, 'k', L.f)
      P.rect(20, 26, 15, 6, 'k', L.f)
      P.rect(5, 23, 17, 2.6, 's', L.f)
      P.segs(
        [
          [28, 26, 34, 6],
          [34, 6, 40, 5],
        ],
        2.6,
      )
    })
    S.box(kx - 30, y, z + 4, 22, 15, 20, {
      ns: 1,
      f: 'w',
      deco: (P, w) => {
        P.rect(3, 3, w - 6, 5, 'k', 0)
      },
    })
    S.cyl(kx - 19, y + 15, z + 14, 5, 2, { f: 'k', t: 's' })
    for (const i of [0, 1]) {
      const x = W * (0.18 + i * 0.62)
      S.cyl(x, 0, 34, 14, 4, { r2: 12, f: 'k', t: 'k' })
      S.cyl(x, 4, 34, 2, 44, { f: 'p' })
      S.cyl(x, 48, 34, 15, 6, { f: i ? 'k' : 's', t: 'd' })
    }
  },
}
function terraceScene(S: Scene, { W }: RoomSize) {
  S.back((v) => {
    v.pl(
      [
        [0, 0, 0],
        [W, 0, 0],
        [W, 0, 160],
        [0, 0, 160],
      ],
      'w',
      1.4,
    )
    v.flat(0).segs(
      [...Array(6)].map((_, i) => [0, i * 28, W, i * 28]),
      0.6,
    )
  })
  S.box(6, 0, 64, 34, 30, 22, {
    f: 'p',
    deco: (P) => P.segs([[0, 6, 34, 6]], 0.8),
  })
  plant(S, 26, 100, 80)
  for (const z of [4, 156])
    for (let i = 0; i * 13 < W; i++)
      S.rod(
        [
          [2 + i * 13, 0, z],
          [2 + i * 13, 92, z],
        ],
        i % 5 === 0 ? 2.6 : 1.1,
      )
  S.rod(
    [
      [2, 92, 4],
      [W, 92, 4],
    ],
    3.2,
  )
  S.rod(
    [
      [2, 92, 156],
      [W, 92, 156],
    ],
    2.6,
  )
  S.rod(
    [
      [2, 92, 4],
      [2, 92, 156],
    ],
    3.2,
  )
  for (let i = 1; i < 8; i++)
    S.rod(
      [
        [2, 0, 4 + i * 19],
        [2, 92, 4 + i * 19],
      ],
      1.1,
    )
}
function roofScene(
  S: Scene,
  { W, D: RD, phone, x0 = 0, shaft = 0, look }: RoomSize,
) {
  S.back((v) => {
    v.pl(
      [
        [x0, 0, 0],
        [W, 0, 0],
        [W, 0, RD],
        [x0, 0, RD],
      ],
      'w',
      1.4,
    )
    const s = []
    for (let x = x0 + 30; x < W; x += 30) s.push([x, 0, x, RD])
    for (let z = 30; z < RD; z += 30) s.push([x0, z, W, z])
    v.flat(0).segs(s, 0.6)
  })
  S.box(x0, 0, RD - 8, W - x0, 26, 8, { ns: 1, t: 'w', f: 'a' })
  for (let i = 0; i <= 8; i++) {
    const x = x0 + 4 + ((W - x0 - 8) * i) / 8
    S.rod(
      [
        [x, 26, RD - 4],
        [x, 66, RD - 4],
      ],
      1.4,
    )
  }
  S.rod(
    [
      [x0 + 2, 66, RD - 4],
      [W - 2, 66, RD - 4],
    ],
    2.2,
  )
  S.rod(
    [
      [x0 + 2, 46, RD - 4],
      [W - 2, 46, RD - 4],
    ],
    1.2,
  )
  const unit = (x: number, z: number) =>
    S.box(x, 6, z, 42, 34, 18, {
      f: 'w',
      deco: (P) => {
        P.circ(15, 17, 12.5, 'k', 1.2)
        for (const r of [3, 6, 9]) P.circ(15, 17, r, 0, 0.5, 0, 6.3, 'paper')
        P.segs(
          [
            [32, 5, 40, 5],
            [32, 9, 40, 9],
            [32, 13, 40, 13],
          ],
          0.8,
        )
      },
    })
  const aerial = (ax: number, az: number, h: number) => {
    S.rod(
      [
        [ax, 0, az],
        [ax, h, az],
      ],
      2.4,
    )
    for (const [y, n] of [
      [h - 8, 7],
      [h - 32, 5],
    ]) {
      S.rod(
        [
          [ax - 22, y, az],
          [ax + 26, y, az],
        ],
        1.8,
      )
      for (let i = 0; i < n; i++)
        S.rod(
          [
            [ax - 20 + i * 7, y, az - 10],
            [ax - 20 + i * 7, y, az + 10],
          ],
          1.2,
        )
    }
  }
  /* the water tower: four braced legs, a platform, a riveted tank under a cone, a ladder up the side */
  const tower = (
    cx: number,
    cz: number,
    a: number,
    ph: number,
    r: number,
    h: number,
  ) => {
    const L = cx - a,
      Q = cx + a,
      z0 = cz - a,
      z1 = cz + a
    for (const x of [L, Q])
      for (const z of [z1, z0])
        S.rod(
          [
            [x, 0, z],
            [x, ph, z],
          ],
          3.6,
          { hollow: 1 },
        )
    for (const z of [z1, z0]) {
      S.rod(
        [
          [L, ph * 0.5, z],
          [Q, ph * 0.5, z],
        ],
        1.8,
      )
      S.rod(
        [
          [L, 2, z],
          [Q, ph * 0.5, z],
        ],
        1.3,
      )
      S.rod(
        [
          [Q, 2, z],
          [L, ph * 0.5, z],
        ],
        1.3,
      )
      S.rod(
        [
          [L, ph * 0.5, z],
          [Q, ph, z],
        ],
        1.3,
      )
      S.rod(
        [
          [Q, ph * 0.5, z],
          [L, ph, z],
        ],
        1.3,
      )
    }
    S.box(L - 8, ph, z0 - 8, 2 * a + 16, 5, 2 * a + 16, {
      ns: 1,
      f: 'k',
      s: 'k',
      t: 'w',
      un: 'x',
    })
    S.rod(
      [
        [cx, 0, cz],
        [cx, ph, cz],
      ],
      4.4,
      { hollow: 1 },
    )
    S.cyl(cx, ph + 5, cz, r, h, {
      f: 'w',
      t: 'w',
      lw: 2,
      deco: (v) => {
        const c = v.c,
          arc = (y: number, l: number) => {
            c.beginPath()
            for (let i = 0; i <= 16; i++) {
              const t = (-i / 16) * Math.PI,
                p = v.p(cx + Math.cos(t) * r, y, cz + Math.sin(t) * r)
              if (i) c.lineTo(p[0], p[1])
              else c.moveTo(p[0], p[1])
            }
            v.line(l)
          }
        for (const k of [0.06, 0.36, 0.4, 0.68, 0.72, 0.95])
          arc(ph + 5 + h * k, k === 0.06 || k === 0.95 ? 1.6 : 0.9)
        for (let i = 1; i < 12; i++) {
          const t = (-i / 12) * Math.PI,
            x = cx + Math.cos(t) * r,
            z = cz + Math.sin(t) * r
          v.pl(
            [
              [x, ph + 5 + h * (i % 2 ? 0.06 : 0.4), z],
              [x, ph + 5 + h * (i % 2 ? 0.36 : 0.68), z],
            ],
            0,
            0.5,
            1,
          )
        }
      },
    })
    /* on a birthday the roof of the tank is a party hat */
    const cone = r * (look === 'birthday' ? 0.95 : 0.42),
      peak = ph + 5 + h + cone
    S.cyl(cx, ph + 5 + h, cz, r + 3, cone, {
      r2: 3,
      f: look ? 's' : 'k',
      t: 'w',
    })
    if (look)
      dressTower(S, look, { x: cx, z: cz, r, y: ph + 5, top: ph + 5 + h, peak })
    else S.cyl(cx, peak, cz, 3, 5, { f: 'w', t: 'w' })
    const lx = cx - r * 0.5,
      lz = cz - r * 1.02
    for (const d of [0, 9])
      S.rod(
        [
          [lx + d, ph + 5, lz],
          [lx + d, ph + h + 8, lz],
        ],
        1.5,
      )
    for (let y = ph + 11; y < ph + h + 6; y += 8)
      S.rod(
        [
          [lx, y, lz],
          [lx + 9, y, lz],
        ],
        1,
      )
  }
  if (phone) {
    tower(W * 0.8, 128, 24, 58, 30, 52)
    unit(W * 0.42, 120)
    unit(W * 0.42 + 50, 120)
    aerial(W * 0.6, 205, 132)
    S.rod(
      [
        [W * 0.42 + 20, 4, 116],
        [W * 0.8 - 6, 4, 116],
      ],
      3,
      { hollow: 1 },
    )
    if (!look) S.box(W * 0.36, 0, 30, 40, 10, 34, { f: 'p', s: 'c', t: 'x' })
    else {
      /* clear of the guest in the corner */
      treat(S, look, W * 0.39, 0, 50, 1.7)
      bunting(S, look, [8, 78], [W * 0.6, 128], 206, 12)
      bunting(S, look, [W * 0.6, 128], [W - 6, 78], 206, 10)
    }
  } else {
    const sw = shaft,
      wide = W > 430,
      tx = wide ? W * 0.6 : W * 0.56
    tower(tx, 128, 34, 96, 42, 74)
    /* stair house */
    S.box(W - sw, 0, 70, sw - 6, 104, 110, {
      f: 'w',
      s: 'b',
      deco: (P, w, h) => {
        P.segs(
          [...Array(13)].map((_, i) => [0, i * 8 + 4, w, i * 8 + 4]),
          0.45,
        )
        const d = Math.min(34, w * 0.6)
        P.rect(w * 0.5 - d / 2, 20, d, h - 20, 'k', 1.5)
        P.rect(w * 0.5 - d / 2 + 4, 26, d - 8, 30, 'h', 0.8)
        P.circ(w * 0.5 + d / 2 - 4, 64, 1.6, 'w', 0)
        P.rect(w * 0.5 - 6, 8, 12, 7, 's', 1)
      },
    })
    S.box(W - sw - 6, 104, 64, sw + 6, 5, 122, {
      ns: 1,
      f: 'w',
      t: 'w',
      s: 'b',
      un: 'c',
    })
    S.cyl(W - sw * 0.3, 109, 120, 9, 16, { f: 'p', t: 'k' })
    S.cyl(W - sw * 0.3, 125, 120, 13, 5, { r2: 4, f: 'k', t: 'k' })
    S.rod(
      [
        [W - sw + 10, 109, 90],
        [W - sw + 10, 176, 90],
      ],
      1.6,
    )
    /* outdoor units in a row, a pipe along the slab, the TV aerial */
    for (let i = 2; i >= 0; i--) unit(x0 + 22 + i * 50, 150)
    S.rod(
      [
        [x0 + 36, 3, 140],
        [tx, 3, 140],
        [tx, 3, 128],
      ],
      3.6,
      { hollow: 1 },
    )
    aerial(x0 + 12, 205, 150)
    if (look) {
      treat(S, look, x0 + 165, 0, 62, 1.9)
      bunting(S, look, [x0 + 12, 142], [tx, 150], 206, 20)
      bunting(S, look, [tx, 150], [W - sw * 0.4, 132], 206, 16)
    }
    /* skylight over the stairs, two vents */
    S.box(x0 + 70, 0, 40, 54, 3, 46, { f: 'd', s: 'k', ns: 1 })
    S.box(x0 + 74, 3, 44, 46, 14, 38, { f: 'p', s: 'c', t: 'x', ns: 1 })
    for (const [x, z] of [
      [tx + 62, 70],
      [tx + 62, 104],
    ]) {
      if (x < W - sw - 14) {
        S.cyl(x, 0, z, 5, 22, { f: 'p', t: 'k' })
        S.cyl(x, 22, z, 9, 7, { r2: 3, f: 'k', t: 'k' })
      }
    }
  }
  /* front kerb */
  S.box(x0, -16, -6, W - x0, 32, 8, {
    ns: 1,
    t: 'w',
    f: 'w',
    lw: 2.2,
    deco: (P, w) => P.segs([[0, 4, w, 4]], 0.8),
  })
}

export function furnish(room: RoomName, S: Scene, size: RoomSize) {
  const dressed = { ...size, look: dayLook() }
  if (room === 'roof') roofScene(S, dressed)
  else if (room === 'terrace') terraceScene(S, dressed)
  else {
    ROOMS[room](S, dressed)
    if (dressed.look) hangBunting(S, dressed.look, size.W, size.H)
  }
}
