import { L, Pen, Scene, View, rng } from './ink'
import type { Point, Random, Theme } from './ink'

/* --- small isometric drawings, picked by type and varied by name --- */
class Iso extends View {
  constructor(
    c: CanvasRenderingContext2D,
    t: Theme,
    u: number,
    public ox: number,
    public oy: number,
  ) {
    super(c, t, u, 1, 0, 0, 0, 0)
    this.ecx = -1e9
    this.ecy = 1e9
  }
  f() {
    return 1
  }
  p(x: number, y: number, z: number): Point {
    return [
      this.ox + (x - z) * 0.866 * this.u,
      this.oy - (x + z) * 0.5 * this.u - y * this.u,
    ]
  }
  front(z: number, x = 0, y = 0) {
    const p = new Pen(this, (a, b) => this.p(x + a, y - b, z), 1)
    p.z = z
    return p
  }
}
const ART = {
  hardware(S: Scene, R: Random) {
    const n = 5 + ((R() * 3) | 0)
    S.box(0, 0, 0, 52, 3, 32, { ns: 1, f: 'k', s: 'k', t: 'w' })
    for (const z of [1.5, 28]) {
      S.box(6, 3, z, 40, 3, 2.6, { ns: 1, f: 'k', s: 'k', t: 'k', thin: 1 })
    }
    const a = R() < 0.5
    S.box(a ? 6 : 30, 3, 8, 17, 4, 16, {
      ns: 1,
      t: 'p',
      f: 'c',
      top: (P) => P.rect(3, 3, 11, 10, 0, L.f),
    })
    S.box(a ? 33 : 9, 3, 11, 9, 2.4, 9, { ns: 1, t: 'k', f: 'k', s: 'k' })
    S.box(-3, 3, 12, 8, 3.6, 8, { ns: 1, t: 's', f: 'w' })
    for (let i = 0; i < n - 4; i++)
      S.box(26 + i * 4, 3, 9 + i * 4, 2.4, 2, 4, { ns: 1, thin: 1, t: 'k' })
  },
  app(S: Scene, R: Random) {
    const ph = R() < 0.35
    if (ph) {
      S.box(4, 0, 8, 30, 54, 4, {
        ns: 1,
        f: 'k',
        s: 'k',
        deco: (P, w, h) => {
          P.rect(2, 3, w - 4, h - 9, 'w', L.f)
          P.rect(4, 6, w - 8, 9, 's', 0)
          P.segs(
            [0, 1, 2, 3, 4, 5].map((i) => [
              4,
              20 + i * 4.4,
              w - 5 - ((i * 7) % 11),
              20 + i * 4.4,
            ]),
            L.m,
          )
        },
      })
      return
    }
    S.box(0, 0, 0, 50, 3, 30, {
      ns: 1,
      t: 'p',
      top: (P) => {
        const q = []
        for (let i = 0; i < 9; i++)
          for (let j = 0; j < 3; j++)
            q.push([4 + i * 4.8, 14 + j * 4, 3.4, 2.6])
        P.rects(q, 'k', 0)
        P.rect(17, 3, 16, 8, 0, L.f)
      },
    })
    const k = (R() * 3) | 0
    S.box(0, 3, 30, 50, 33, 2.4, {
      ns: 1,
      f: 'k',
      s: 'k',
      deco: (P, w, h) => {
        P.rect(2.4, 2.4, w - 4.8, h - 5, 'w', L.f)
        P.rect(2.4, 2.4, w - 4.8, 3.4, 'k', 0)
        if (k === 0) {
          P.rect(5, 9, 12, 16, 'b', L.f)
          P.segs(
            [0, 1, 2, 3, 4].map((i) => [
              21,
              11 + i * 3.6,
              40 - ((i * 5) % 9),
              11 + i * 3.6,
            ]),
            L.m,
          )
        } else if (k === 1) {
          P.rects(
            [0, 1, 2].map((i) => [5 + i * 14, 9, 11, 9]),
            'b',
            L.f,
          )
          P.rects(
            [
              [5, 21, 11, 7],
              [33, 21, 11, 7],
            ],
            'w',
            L.f,
          )
          P.rect(19, 21, 11, 7, 's', L.f)
        } else {
          P.poly(
            [
              [5, 26],
              [14, 16],
              [22, 21],
              [33, 11],
              [44, 14],
            ],
            0,
            L.c,
            1,
            'spot',
          )
          P.segs([[5, 28, 45, 28]], L.f)
        }
      },
    })
  },
  service(S: Scene, R: Random) {
    const n = 2 + ((R() * 2) | 0),
      h = n === 2 ? 15 : 11
    for (let i = 0; i < n; i++) {
      const v = R() < 0.5
      S.box(0, i * h, 0, 40, h - 1.5, 34, {
        ns: 1,
        f: i % 2 === 0 ? 'k' : 'w',
        s: 'b',
        deco: (P, w, hh) => {
          const q = []
          for (let a = 0; a < 6; a++)
            for (let b = 0; b < (hh > 11 ? 4 : 3); b++)
              q.push([v ? 4 + a * 3.2 : 17 + a * 3.2, 3 + b * 2.5, 1.8, 1.4])
          P.rects(q, i % 2 === 0 ? 'w' : 'k', 0)
          P.circ(v ? w - 6 : 7, hh / 2, 1.8, 's', 0)
        },
      })
    }
  },
  library(S: Scene, R: Random) {
    S.box(0, 0, 0, 36, 28, 36, {
      ns: 1,
      f: 'w',
      s: 'b',
      t: 'p',
      deco: (P, _w, h) => {
        P.segs(
          [...Array(6)].map((_, i) => [5 + i * 5.2, 2, 5 + i * 5.2, h - 2]),
          L.m,
        )
        P.rect(9, 8, 18, 11, 'w', L.c)
        P.rect(12, 11, 12, 2.4, 's', 0)
        P.segs([[12, 16, 22, 16]], L.m)
      },
      top: (P) => P.rect(14, 0, 8, 36, 'c', L.f),
    })
    if (R() < 0.6)
      S.box(6, 28, 6, 22, 13, 22, {
        ns: 1,
        t: 'w',
        s: 'b',
        top: (P) => P.rect(8, 0, 6, 22, 'c', L.f),
      })
  },
  old(S: Scene) {
    S.box(0, 0, 0, 42, 30, 36, {
      ns: 1,
      f: 'p',
      s: 'c',
      t: 'w',
      deco: (P, w, h) => {
        P.rect(w / 2 - 4, 0, 8, h, 'h', L.f)
        P.rect(5, 17, 14, 8, 'w', L.f)
        P.segs(
          [
            [7, 20, 16, 20],
            [7, 22.4, 13, 22.4],
          ],
          L.f,
        )
      },
      top: (P, w, d) => P.rect(w / 2 - 4, 0, 8, d, 'h', L.f),
    })
  },
}
export type IconKind = keyof typeof ART

/** Draws one icon of `w` by `h` pixels. The same seed always gives the same icon. */
export function drawIcon(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  kind: IconKind,
  seed: string,
  t: Theme,
) {
  const S = new Scene()
  ART[kind](S, rng(seed))
  const v0 = new Iso(c, t, 1, 0, 0)
  let a = 1e9,
    b = 1e9,
    e = -1e9,
    f = -1e9
  for (const o of S.o)
    for (const x of [o.b[0], o.b[1]])
      for (const y of [o.b[2], o.b[3]])
        for (const z of [o.b[4], o.b[5]]) {
          const p = v0.p(x, y, z)
          a = Math.min(a, p[0])
          e = Math.max(e, p[0])
          b = Math.min(b, p[1])
          f = Math.max(f, p[1])
        }
  const u = Math.min((w - 6) / (e - a), (h - 6) / (f - b)),
    v = new Iso(c, t, u, w / 2 - ((a + e) / 2) * u, h / 2 - ((b + f) / 2) * u)
  S.draw(v)
}
