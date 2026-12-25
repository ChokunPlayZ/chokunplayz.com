/* The ink engine: one eye, one picture plane, centimetres in, ink out. */

import type { DayLook } from '@/data/seasonal'

/** `[x, y]`, `[x, y, z]`, or the four numbers of a segment or rectangle. */
export type Point = Array<number>
/** `[x0, x1, y0, y1, z0, z1]` */
export type Bounds = [number, number, number, number, number, number]
type Flag = boolean | 0 | 1
export type Random = () => number
export type ColorKey = 'paper' | 'ink' | 'spot' | 'hi' | 'tint' | 'st'
/**
 * p paper, w highlight, k ink, s spot blue, t tint, a to d dots from light to
 * dark, h hatch, x crosshatch, g fine hatch. 0 leaves the shape unfilled.
 */
export type Fill =
  | 'p'
  | 'w'
  | 'k'
  | 's'
  | 't'
  | 'a'
  | 'b'
  | 'c'
  | 'd'
  | 'h'
  | 'x'
  | 'g'
  | 0
type FillKey = Exclude<Fill, 0>
export type ThemeName = 'day' | 'out' | 'lit' | 'pale' | 'dim'
export interface Theme extends Record<ColorKey, string> {
  base: Record<FillKey, string>
  pat: Partial<Record<FillKey, CanvasPattern>>
}
export interface Solid {
  b: Bounds
  draw: (v: View) => void
}
interface BoxOptions {
  /** Front, side, top and underside fill. */
  f?: Fill
  s?: Fill
  t?: Fill
  un?: Fill
  /** No shadow on the floor. */
  ns?: Flag
  /** Fine lines only, no outline. */
  thin?: Flag
  lw?: number
  side?: (P: Pen, d: number, h: number) => void
  top?: (P: Pen, w: number, d: number) => void
  deco?: (P: Pen, w: number, h: number, v: View) => void
}
interface CylOptions {
  /** Radius at the top, when it differs from the bottom. */
  r2?: number
  f?: Fill
  t?: Fill
  un?: Fill
  lw?: number
  /** No shading lines. */
  flat?: Flag
  top?: (P: Pen) => void
  deco?: (v: View, cx: number) => void
}

/** Line weights: outline, contour, medium, fine. */
export const L = { h: 2.3, c: 1.45, m: 0.95, f: 0.6 }
/** A repeatable random source, so a room looks the same on every visit. */
export const rng = (s: string): Random => {
  let a = 0
  for (const c of String(s)) a = (a * 31 + c.charCodeAt(0)) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Pixel density the drawings are made at. Set by `prepareThemes`. */
export let dpr = 1
export let themes = {} as Record<ThemeName, Theme>
function tile(
  n: number,
  fn: (x: CanvasRenderingContext2D, n: number) => void,
): CanvasPattern {
  const c = document.createElement('canvas')
  c.width = c.height = Math.round(n * dpr)
  const x = c.getContext('2d')!
  x.scale(c.width / n, c.height / n)
  fn(x, n)
  const p = x.createPattern(c, 'repeat')!
  p.setTransform(new DOMMatrix().scale(n / c.width))
  return p
}
function theme(
  paper: string,
  ink: string,
  spot: string,
  hi: string,
  tint: string,
  st: string,
): Theme {
  const dots = (r: number) =>
    tile(6, (x, n) => {
      x.fillStyle = paper
      x.fillRect(0, 0, n, n)
      x.fillStyle = ink
      for (const [a, b] of [
        [0, 0],
        [n, 0],
        [0, n],
        [n, n],
        [n / 2, n / 2],
      ]) {
        x.beginPath()
        x.arc(a, b, r, 0, 7)
        x.fill()
      }
    })
  const hat = (n: number, w: number, both?: boolean) =>
    tile(n, (x) => {
      x.fillStyle = paper
      x.fillRect(0, 0, n, n)
      x.strokeStyle = ink
      x.lineWidth = w
      x.beginPath()
      for (const k of [-n, 0, n]) {
        x.moveTo(k - 1, n + 1)
        x.lineTo(k + n + 1, -1)
        if (both) {
          x.moveTo(k - 1, -1)
          x.lineTo(k + n + 1, n + 1)
        }
      }
      x.stroke()
    })
  return {
    paper,
    ink,
    spot,
    hi,
    tint,
    st,
    base: {
      t: tint,
      p: paper,
      w: hi,
      k: ink,
      s: spot,
      a: paper,
      b: paper,
      c: paper,
      d: paper,
      h: paper,
      x: paper,
      g: paper,
    },
    pat: {
      a: dots(0.62),
      b: dots(0.98),
      c: dots(1.42),
      d: dots(1.95),
      h: hat(6, 0.8),
      x: hat(7, 0.8, true),
      g: hat(4, 0.7),
    },
  }
}
/** The birthday the site is dressed for, if any. Set on <html> in __root.tsx. */
export const dayLook = () =>
  document.documentElement.dataset.look as DayLook | undefined
export function prepareThemes() {
  dpr = Math.min(devicePixelRatio || 1, innerWidth < 1140 ? 1.5 : 1.75)
  if (dayLook() === 'itsuki') {
    /* the same five, in the red of her hair */
    themes = {
      day: theme(
        '#ffffff',
        '#10141c',
        '#f0524f',
        '#ffffff',
        '#ffe7e4',
        '#b3201f',
      ),
      out: theme(
        '#2b0f17',
        '#fdebe8',
        '#ff948c',
        '#2b0f17',
        '#451c27',
        '#ff948c',
      ),
      lit: theme(
        '#ff948c',
        '#2b0f17',
        '#fff5f3',
        '#fff5f3',
        '#ffc8c2',
        '#2b0f17',
      ),
      pale: theme(
        '#ffffff',
        '#bba6a6',
        '#f0524f',
        '#ffffff',
        '#fff3f1',
        '#b3201f',
      ),
      dim: theme(
        '#2b0f17',
        '#8a646d',
        '#ff948c',
        '#2b0f17',
        '#451c27',
        '#ff948c',
      ),
    }
    return
  }
  themes = {
    day: theme(
      '#ffffff',
      '#10141c',
      '#0ea5e9',
      '#ffffff',
      '#e0f2fe',
      '#0369a1',
    ),
    out: theme(
      '#0f172a',
      '#e2edf8',
      '#7dd3fc',
      '#0f172a',
      '#1e293b',
      '#7dd3fc',
    ),
    lit: theme(
      '#7dd3fc',
      '#0f172a',
      '#f0f9ff',
      '#f0f9ff',
      '#bae6fd',
      '#0f172a',
    ),
    pale: theme(
      '#ffffff',
      '#9aa8b8',
      '#0ea5e9',
      '#ffffff',
      '#f0f9ff',
      '#0369a1',
    ),
    dim: theme(
      '#0f172a',
      '#64748b',
      '#7dd3fc',
      '#0f172a',
      '#1e293b',
      '#7dd3fc',
    ),
  }
}
/** Convex outline around a set of points. */
export function hull(points: Array<Point>): Array<Point> {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const h = (q: Array<Point>) => {
    const r: Array<Point> = []
    for (const c of q) {
      while (r.length > 1) {
        const a = r[r.length - 2],
          b = r[r.length - 1]
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0)
          r.pop()
        else break
      }
      r.push(c)
    }
    r.pop()
    return r
  }
  return h(p).concat(h(p.reverse()))
}
/** Draws flat ink on any plane through a mapping. */
export class Pen {
  z = 0
  constructor(
    public v: View,
    /** Plane coordinates in, canvas coordinates out. */
    public m: (a: number, b: number) => Point,
    /** Line weight factor of this plane. */
    public k: number,
    /** Faces the reader, so circles stay round. */
    public front = false,
  ) {}
  path(pts: Array<Point>, open?: Flag) {
    const c = this.v.c
    c.beginPath()
    pts.forEach((p, i) => {
      const q = this.m(p[0], p[1])
      i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])
    })
    if (!open) c.closePath()
    return this
  }
  ink(fill?: Fill, lw?: number, col?: ColorKey) {
    this.v.paint(fill)
    if (lw) this.v.line(lw * this.k, col)
    return this
  }
  poly(
    pts: Array<Point>,
    fill?: Fill,
    lw?: number,
    open?: Flag,
    col?: ColorKey,
  ) {
    return this.path(pts, open).ink(fill, lw, col)
  }
  rect(
    a: number,
    b: number,
    w: number,
    h: number,
    fill?: Fill,
    lw?: number,
    col?: ColorKey,
  ) {
    return this.poly(
      [
        [a, b],
        [a + w, b],
        [a + w, b + h],
        [a, b + h],
      ],
      fill,
      lw,
      0,
      col,
    )
  }
  rects(l: Array<Point>, fill?: Fill, lw?: number) {
    if (!l.length) return this
    const c = this.v.c
    c.beginPath()
    for (const [a, b, w, h] of l) {
      const p = this.m(a, b),
        q = this.m(a + w, b),
        r = this.m(a + w, b + h),
        s = this.m(a, b + h)
      c.moveTo(p[0], p[1])
      c.lineTo(q[0], q[1])
      c.lineTo(r[0], r[1])
      c.lineTo(s[0], s[1])
      c.closePath()
    }
    return this.ink(fill, lw)
  }
  segs(l: Array<Point>, lw: number, col?: ColorKey) {
    const c = this.v.c
    c.beginPath()
    for (const s of l) {
      const p = this.m(s[0], s[1]),
        q = this.m(s[2], s[3])
      c.moveTo(p[0], p[1])
      c.lineTo(q[0], q[1])
    }
    this.v.line(lw * this.k, col)
    return this
  }
  circ(
    a: number,
    b: number,
    r: number,
    fill?: Fill,
    lw?: number,
    a0 = 0,
    a1 = 6.2832,
    col?: ColorKey,
  ) {
    if (this.front) {
      const q = this.m(a, b),
        c = this.v.c
      c.beginPath()
      c.arc(q[0], q[1], r * this.v.u * this.v.f(this.z), a0, a1)
      return this.ink(fill, lw, col)
    }
    const n = 22,
      p: Array<Point> = []
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      p.push([a + Math.cos(t) * r, b + Math.sin(t) * r])
    }
    return this.poly(p, fill, lw, a1 - a0 < 6.2, col)
  }
  text(
    s: string,
    a: number,
    b: number,
    px: number,
    o: { fill?: 'spot' | ColorKey; vert?: Flag } = {},
  ) {
    const c = this.v.c,
      q = this.m(a, b)
    c.save()
    c.fillStyle = this.v.t[o.fill === 'spot' ? 'st' : (o.fill ?? 'ink')]
    c.font = /[^ -~]/.test(s)
      ? `900 ${px}px "Zen Kaku Gothic New","Yu Gothic",sans-serif`
      : `400 ${px}px "Dela Gothic One",sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (o.vert) {
      ;[...s].forEach((ch, i) => {
        if (ch === 'ー') {
          c.save()
          c.translate(q[0], q[1] + (i + 0.5) * px * 1.12)
          c.rotate(Math.PI / 2)
          c.scale(1, -1)
          c.fillText(ch, 0, 0)
          c.restore()
        } else {
          const sm = 'ッャュョァィゥェォ'.includes(ch)
          c.fillText(
            ch,
            q[0] + (sm ? px * 0.1 : 0),
            q[1] + (i + 0.5) * px * 1.12 - (sm ? px * 0.08 : 0),
          )
        }
      })
    } else c.fillText(s, q[0], q[1])
    c.restore()
    return this
  }
}
/** One eye looking at centimetres: x right, y up, z away from the reader. */
export class View {
  ecx: number
  ecy: number
  constructor(
    public c: CanvasRenderingContext2D,
    public t: Theme,
    /** Pixels per centimetre at the picture plane. */
    public u: number,
    /** Distance from the eye to the picture plane, in pixels. */
    public D: number,
    public ex: number,
    public ey: number,
    public X0: number,
    public Y0: number,
  ) {
    this.ecx = (ex - X0) / u
    this.ecy = (Y0 - ey) / u
    c.lineJoin = 'round'
    c.lineCap = 'round'
  }
  f(z: number) {
    return this.D / (this.D + z * this.u)
  }
  p(x: number, y: number, z: number): Point {
    const f = this.f(z)
    return [
      this.ex + (this.X0 + x * this.u - this.ex) * f,
      this.ey + (this.Y0 - y * this.u - this.ey) * f,
    ]
  }
  paint(k?: Fill) {
    if (!k) return
    const c = this.c,
      t = this.t
    c.fillStyle = t.pat[k] ?? t.base[k]
    c.fill()
  }
  line(w: number, col?: ColorKey) {
    this.c.lineWidth = w
    this.c.strokeStyle = col ? this.t[col] : this.t.ink
    this.c.stroke()
  }
  front(z: number, x = 0, y = 0): Pen {
    const p = new Pen(
      this,
      (a, b) => this.p(x + a, y - b, z),
      0.45 + 0.55 * this.f(z),
      true,
    )
    p.z = z
    return p
  }
  side(x: number, y = 0, z = 0, down?: Flag): Pen {
    return new Pen(this, (a, b) => this.p(x, down ? y - b : y + b, z + a), 0.8)
  }
  flat(y: number, x = 0, z = 0): Pen {
    return new Pen(this, (a, b) => this.p(x + a, y, z + b), 0.8)
  }
  pl(pts: Array<Point>, fill?: Fill, lw?: number, open?: Flag, col?: ColorKey) {
    const c = this.c
    c.beginPath()
    pts.forEach((p, i) => {
      const q = this.p(p[0], p[1], p[2])
      i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])
    })
    if (!open) c.closePath()
    this.paint(fill)
    if (lw) this.line(lw * (0.45 + 0.55 * this.f(pts[0][2])), col)
  }
}
/** A pen that draws nothing, for planes a flat face doesn't show. */
export const NIL: Pen = new Proxy({} as Pen, { get: (_, _key, me) => () => me })
export type Face = 'back' | 'lft' | 'rgt' | 'cei' | 'flr'
/** One flat face of a room, drawn square-on; CSS puts it back in perspective. */
export class Flat extends View {
  constructor(
    c: CanvasRenderingContext2D,
    t: Theme,
    u: number,
    public W: number,
    public H: number,
    public depth: number,
    public k: Face,
  ) {
    super(c, t, u, 1, 0, 0, 0, 0)
    this.ecx = W / 2
    this.ecy = H / 2
  }
  f() {
    return 1
  }
  p(x: number, y: number, z: number): Point {
    const u = this.u,
      k = this.k
    return k === 'back'
      ? [x * u, (this.H - y) * u]
      : k === 'flr' || k === 'cei'
        ? [x * u, z * u]
        : [z * u, (this.H - y) * u]
  }
  line(w: number, col?: ColorKey) {
    super.line(this.k === 'back' ? w * 1.3 : w * 1.1, col)
  }
  front(z: number, x?: number, y?: number) {
    return this.k === 'back' && z > this.depth - 3 ? super.front(z, x, y) : NIL
  }
  side(x: number, ...a: [y?: number, z?: number, down?: Flag]) {
    return (this.k === 'lft' && x < 1) || (this.k === 'rgt' && x > this.W - 1)
      ? super.side(x, ...a)
      : NIL
  }
  flat(y: number, ...a: [x?: number, z?: number]) {
    return (this.k === 'flr' && y < 1) || (this.k === 'cei' && y > this.H - 1)
      ? super.flat(y, ...a)
      : NIL
  }
}
/** A list of solids with bounding boxes. The drawing order is solved for the eye. */
export class Scene {
  o: Array<Solid> = []
  bg: Array<(v: View) => void> = []
  back(fn: (v: View) => void) {
    this.bg.push(fn)
  }
  free(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    draw: (v: View, x: number) => void,
  ) {
    this.o.push({ b: [x, x + w, y, y + h, z, z + d], draw: (v) => draw(v, x) })
    return this
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    q: BoxOptions = {},
  ) {
    const b: Bounds = [x, x + w, y, y + h, z, z + d]
    if (y === 0 && !q.ns)
      this.bg.push((v) =>
        v.pl(
          [
            [x + w, 0, z],
            [x + w + d * 0.22 + 4, 0, z + 6],
            [x + w + d * 0.22 + 4, 0, z + d],
            [x + w, 0, z + d],
          ],
          'c',
        ),
      )
    this.o.push({
      b,
      draw: (v) => {
        const X = x + w,
          Y = y + h,
          Z = z + d,
          i = q.thin ? L.f : L.m,
          sf = q.s || 'b',
          tf = q.t || 'w'
        if (v.ecx < x) {
          v.pl(
            [
              [x, y, z],
              [x, Y, z],
              [x, Y, Z],
              [x, y, Z],
            ],
            sf,
            i,
          )
          q.side?.(v.side(x, Y, z, 1), d, h)
        }
        if (v.ecx > X) {
          v.pl(
            [
              [X, y, z],
              [X, Y, z],
              [X, Y, Z],
              [X, y, Z],
            ],
            sf,
            i,
          )
          q.side?.(v.side(X, Y, z, 1), d, h)
        }
        if (v.ecy > Y) {
          v.pl(
            [
              [x, Y, z],
              [X, Y, z],
              [X, Y, Z],
              [x, Y, Z],
            ],
            tf,
            i,
          )
          q.top?.(v.flat(Y, x, z), w, d)
        }
        if (v.ecy < y)
          v.pl(
            [
              [x, y, z],
              [X, y, z],
              [X, y, Z],
              [x, y, Z],
            ],
            q.un || 'd',
            i,
          )
        const P = v.front(z, x, Y)
        P.rect(0, 0, w, h, q.f || 'p', i)
        q.deco?.(P, w, h, v)
        if (!q.thin) {
          const outline = hull(
              [
                [x, y, z],
                [X, y, z],
                [x, Y, z],
                [X, Y, z],
                [x, y, Z],
                [X, y, Z],
                [x, Y, Z],
                [X, Y, Z],
              ].map((p) => v.p(p[0], p[1], p[2])),
            ),
            c = v.c
          c.beginPath()
          outline.forEach((p, i) =>
            i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]),
          )
          c.closePath()
          v.line((q.lw || L.c) * (0.4 + 0.6 * v.f(z)))
        }
      },
    })
    return this
  }
  cyl(
    cx: number,
    y: number,
    cz: number,
    r: number,
    h: number,
    q: CylOptions = {},
  ) {
    const r2 = q.r2 ?? r,
      R = Math.max(r, r2),
      N = 20,
      Y = y + h
    this.o.push({
      b: [cx - R, cx + R, y, Y, cz - R, cz + R],
      draw: (v) => {
        const c = v.c,
          ring = (yy: number, rr: number) => {
            const a: Array<Point> = []
            for (let i = 0; i < N; i++) {
              const t = (i / N) * 6.2832
              a.push(v.p(cx + Math.cos(t) * rr, yy, cz + Math.sin(t) * rr))
            }
            return a
          },
          A = ring(y, r),
          B = ring(Y, r2),
          go = (pts: Array<Point>) => {
            c.beginPath()
            pts.forEach((p, i) =>
              i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]),
            )
            c.closePath()
          }
        const k = 0.4 + 0.6 * v.f(cz)
        go(hull(A.concat(B)))
        v.paint(q.f || 'p')
        v.line((q.lw || L.c) * k)
        if (!q.flat) {
          c.beginPath()
          for (const t of [-0.15, -0.4, -0.62, -0.82, -1.0]) {
            const p = v.p(cx + Math.cos(t) * r, y, cz + Math.sin(t) * r),
              s = v.p(cx + Math.cos(t) * r2, Y, cz + Math.sin(t) * r2)
            c.moveTo(p[0], p[1])
            c.lineTo(s[0], s[1])
          }
          v.line(L.f * k, q.f === 'k' ? 'paper' : undefined)
        }
        if (v.ecy > Y) {
          go(B)
          v.paint(q.t || 'w')
          v.line(L.m * k)
          q.top?.(v.flat(Y, cx, cz))
        } else if (v.ecy < y) {
          go(A)
          v.paint(q.un || 'c')
          v.line(L.m * k)
        }
        q.deco?.(v, cx)
      },
    })
    return this
  }
  rod(P: Array<Point>, lw = 2, o: { hollow?: Flag; col?: ColorKey } = {}) {
    const g = (i: number) => P.map((p) => p[i]),
      b = [0, 1, 2].flatMap((i) => [
        Math.min(...g(i)) - 0.5,
        Math.max(...g(i)) + 0.5,
      ]) as Bounds
    this.o.push({
      b,
      draw: (v) => {
        if (o.hollow) {
          v.pl(P, 0, lw + 1.6, 1)
          v.pl(P, 0, lw - 0.6, 1, 'paper')
        } else v.pl(P, 0, lw, 1, o.col)
      },
    })
    return this
  }
  draw(v: View) {
    for (const f of this.bg) f(v)
    for (const o of this.sort(v)) o.draw(v)
  }
  sort(v: View) {
    const o = this.o,
      n = o.length,
      x = v.ecx,
      y = v.ecy,
      e = 0.6

    const deg = new Int16Array(n),
      out: Array<Array<number>> = Array.from({ length: n }, () => [])
    const bef = (A: Bounds, B: Bounds) => {
      // 1: A first, -1: B first
      if (A[4] >= B[5] - e) return 1
      if (B[4] >= A[5] - e) return -1
      if (A[2] >= B[3] - e) return y >= A[2] ? -1 : 1
      if (B[2] >= A[3] - e) return y >= B[2] ? 1 : -1
      if (A[0] >= B[1] - e) return x >= A[0] ? -1 : 1
      if (B[0] >= A[1] - e) return x >= B[0] ? 1 : -1
      return A[4] + A[5] > B[4] + B[5] ? 1 : -1
    }
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        if (bef(o[i].b, o[j].b) > 0) {
          out[i].push(j)
          deg[j]++
        } else {
          out[j].push(i)
          deg[i]++
        }
      }
    const done = new Uint8Array(n),
      r: Array<Solid> = []
    for (let k = 0; k < n; k++) {
      let b = -1
      for (let i = 0; i < n; i++)
        if (
          !done[i] &&
          (b < 0 ||
            deg[i] < deg[b] ||
            (deg[i] === deg[b] && o[i].b[4] > o[b].b[4]))
        )
          b = i
      done[b] = 1
      r.push(o[b])
      for (const j of out[b]) deg[j]--
    }
    return r
  }
}
/** Solids that touch stay together; the rest is sorted into a few cut-outs by depth. */
export function cutouts(
  S: Scene,
  max: number,
): Array<{ l: Array<Solid>; z: number; n: number }> {
  const o = S.o,
    p = o.map((_, i) => i),
    find = (i: number): number => (p[i] === i ? i : (p[i] = find(p[i]))),
    e = 1.2
  for (let i = 0; i < o.length; i++)
    for (let j = i + 1; j < o.length; j++) {
      const a = o[i].b,
        b = o[j].b
      if (
        a[0] <= b[1] + e &&
        b[0] <= a[1] + e &&
        a[2] <= b[3] + e &&
        b[2] <= a[3] + e &&
        a[4] <= b[5] + e &&
        b[4] <= a[5] + e
      )
        p[find(i)] = find(j)
    }
  const m = new Map<number, Array<Solid>>()
  o.forEach((x, i) => {
    const r = find(i)
    const list = m.get(r)
    if (list) list.push(x)
    else m.set(r, [x])
  })
  const g = [...m.values()]
    .map((l) => ({
      l,
      z:
        (Math.min(...l.map((x) => x.b[4])) +
          Math.max(...l.map((x) => x.b[5]))) /
        2,
      n: l.length,
    }))
    .sort((a, b) => b.z - a.z)
  while (g.length > max) {
    let k = 0
    for (let i = 1; i < g.length - 1; i++)
      if (g[i].z - g[i + 1].z < g[k].z - g[k + 1].z) k = i
    const [a, b] = [g[k], g[k + 1]]
    g.splice(k, 2, {
      l: [...a.l, ...b.l],
      z: (a.z * a.n + b.z * b.n) / (a.n + b.n),
      n: a.n + b.n,
    })
  }
  return g
}
