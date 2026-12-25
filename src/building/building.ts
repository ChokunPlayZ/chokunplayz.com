import { facade } from './facades'
import { FLOORS, floorById } from './floors'
import { drawIcon } from './icons'
import {
  Flat,
  L,
  Scene,
  View,
  cutouts,
  dayLook,
  dpr,
  prepareThemes,
  rng,
  themes,
} from './ink'
import { arrive, cameraDrawing, drawWithFonts } from './picture'
import { DEPTH, furnish } from './rooms'
import { drawSky } from './sky'
import type { FloorId } from './floors'
import type { IconKind } from './icons'
import type { Face, Fill, Point, Theme } from './ink'
import type { RoomName } from './rooms'

/*
 * Stands the drawn rooms up inside the markup of Building.tsx.
 *
 * Each room is drawn once, as flat pieces: back wall, side walls, floor,
 * ceiling and a few cut-outs of furniture. CSS puts the pieces in
 * perspective, so scrolling only changes one matrix per visible room.
 */

/** Height of the eye and of the cut line, as fractions of the screen. */
const EYE = 0.42
const CUT = 0.78
const LIFT_DEPTH = 104
/** From this width on there is room for the neighbours and the sign stack. */
const WIDE = 1140
/** How close the mouse may come before the birthday guest ducks. */
const SHY_PX = 220

interface Box {
  x: number
  y: number
  w: number
  h: number
}
interface Stage {
  el: HTMLElement
  open: HTMLElement
  room: RoomName
  top: number
  w: number
  h: number
  /** The opening between the walls. */
  ox: number
  oy: number
  ow: number
  oh: number
  wall: number
  slab: number
  /** Outside: no walls and no front. */
  bare: boolean
  key: string
  near: boolean
  drawn: boolean
  groups: Array<HTMLElement>
  front?: { el: HTMLElement; face: HTMLElement }
}
interface Shaft {
  key: string
  box: Box
  group: HTMLElement
  ex: number
  car: HTMLElement
  weight: HTMLElement
  label: HTMLElement
  carHeight: number
  front: HTMLElement
  face: HTMLElement
}

export interface BuildingOptions {
  /** Called when the reader arrives on another floor. */
  onFloor: (id: FloorId) => void
}

const div = (className = '') => {
  const d = document.createElement('div')
  d.className = className
  return d
}
const boxOf = (e: Element): Box => {
  const r = e.getBoundingClientRect()
  return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }
}
const isNight = () => document.documentElement.dataset.theme === 'dark'

function paintOn(
  w: number,
  h: number,
  res: number,
  draw: (x: CanvasRenderingContext2D) => void,
) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w * res))
  c.height = Math.max(1, Math.round(h * res))
  const x = c.getContext('2d', { willReadFrequently: true })!
  x.setTransform(c.width / w, 0, 0, c.height / h, 0, 0)
  draw(x)
  return c
}

/** Turns a finished drawing into a plain picture, then gives the canvas memory back. */
function freeze(c: HTMLCanvasElement, box: HTMLElement) {
  c.toBlob((blob) => {
    if (!blob || !box.isConnected) {
      c.width = c.height = 0
      return
    }
    const img = new Image()
    const url = URL.createObjectURL(blob)
    img.alt = ''
    img.decoding = 'async'
    img.draggable = false
    img.src = url
    img
      .decode()
      .then(
        () => {
          if (c.parentNode === box) c.replaceWith(img)
          c.width = c.height = 0
        },
        () => {},
      )
      .finally(() => URL.revokeObjectURL(url))
  })
}

function piece(
  w: number,
  h: number,
  res: number,
  draw: (x: CanvasRenderingContext2D) => void,
) {
  const c = paintOn(w, h, res, draw)
  const d = div('pc')
  d.style.width = w + 'px'
  d.style.height = h + 'px'
  d.append(c)
  queueMicrotask(() => freeze(c, d))
  return d
}

const background = (
  w: number,
  h: number,
  draw: (x: CanvasRenderingContext2D) => void,
) => `url(${paintOn(w, h, dpr, draw).toDataURL()}) 0 0/${w}px ${h}px`

export function mountBuilding(
  root: HTMLElement,
  { onFloor }: BuildingOptions,
): () => void {
  const $ = (s: string, r: Element = root) => r.querySelector<HTMLElement>(s)!
  const $$ = (s: string, r: Element = root) => [
    ...r.querySelectorAll<HTMLElement>(s),
  ]
  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const stop = new AbortController()
  const { signal } = stop

  const plot = $('.plot')
  const cut = $('.cut')
  const cornerEl = root.querySelector<HTMLElement>('.corner')
  const geo = {
    left: 0,
    w: 0,
    phone: false,
    /** Pixels per centimetre. */
    u: 1,
    /** Distance from the eye to the front of the building, in pixels. */
    D: 1,
    ex: 0,
    floors: { x: 0, y: 0, w: 0, h: 0 },
    sideTop: 0,
    signsH: 0,
  }
  let camera: HTMLImageElement | undefined
  let stages: Array<Stage> = []
  let queue: Array<{ stage: Stage; draw: () => void }> = []
  let marks: Array<[FloorId, number]> = []
  let shaft: Shaft | null = null
  let city: { key: string; group: HTMLElement } | null = null
  let cityShown = false
  let sky: { key: string; el: HTMLElement; h: number } | null = null
  /** New drawings fade in, except when day turns to night: that is one switch. */
  let fade = true
  let vh = innerHeight
  let night = isNight()
  let ready = false
  let last = -1
  let current = ''
  const corner = { loaded: false, mouseNear: false, shown: false }

  const cssVar = (k: string, v: string) => root.style.setProperty(k, v)
  /* styles are written many times a second; skip the ones that didn't change */
  const written = new WeakMap<HTMLElement, Record<string, string>>()
  const set = (
    e: HTMLElement,
    k: 'transform' | 'visibility',
    v: string,
  ): void => {
    let old = written.get(e)
    if (!old) written.set(e, (old = {}))
    if (old[k] === v) return
    old[k] = v
    e.style[k] = v
  }
  const eyeAt = (ex: number, ey: number) =>
    `translate(${ex.toFixed(1)}px,${ey.toFixed(1)}px) perspective(${geo.D}px) translate(${(-ex).toFixed(1)}px,${(-ey).toFixed(1)}px)`

  /* ---------- measuring ---------- */

  function wipe(s: Stage) {
    s.near = s.drawn = false
    s.groups.forEach((g) => g.remove())
    s.groups = []
    s.front?.el.remove()
    s.front = undefined
    s.open.style.opacity = ''
    queue = queue.filter((job) => job.stage !== s)
    s.el.classList.remove('near')
  }

  /** Measures everything once, then draws for up to `budget` milliseconds. */
  function relayout(budget: number) {
    night = isNight()
    prepareThemes()
    vh = innerHeight
    const p = boxOf(plot)
    const phone = innerWidth < 700
    const u = phone ? 1.05 : p.w < 900 ? 1.7 : 2.05
    Object.assign(geo, {
      left: p.x,
      w: p.w,
      phone,
      u,
      D: phone ? 620 : 1150,
      ex: p.x + p.w * (phone ? 0.5 : 0.44),
    })
    const outside = night ? themes.out : themes.day
    const inside = night ? themes.lit : themes.day
    const texture = (t: Theme, k: 'g' | 'a') =>
      background(12, 12, (x) => {
        x.fillStyle = t.pat[k] ?? t.base[k]
        x.fillRect(0, 0, 12, 12)
      })
    cssVar('--hatch', texture(outside, 'g'))
    cssVar('--dots', texture(inside, 'a'))
    cssVar('--room', inside.paper)

    const old = new Map(stages.map((s) => [s.el, s]))
    const measuredStages = $$('.stage')
      .filter((e) => e.offsetWidth)
      .map((el): Stage => {
        const open = $('.open', el)
        const b = boxOf(el)
        const o = boxOf(open)
        let room = el.dataset.room as RoomName
        if (room === 'classroom' && phone) room = 'school'
        const key = [b.w | 0, b.h | 0, o.x | 0, night, dpr, room].join()
        const measured = {
          top: b.y,
          w: b.w,
          h: b.h,
          ox: o.x,
          oy: o.y,
          ow: o.w,
          oh: o.h,
          wall: o.x - b.x,
          slab: o.y - b.y,
        }
        const before = old.get(el)
        if (before?.key === key) {
          old.delete(el)
          return Object.assign(before, measured)
        }
        return {
          ...measured,
          el,
          open,
          room,
          bare: room === 'roof' || room === 'terrace',
          key,
          near: false,
          drawn: false,
          groups: [],
        }
      })
    old.forEach(wipe)
    stages = measuredStages

    marks = FLOORS.map((f) => [f.id, boxOf($(`#${f.id}`)).y])
    geo.floors = boxOf($('.floors'))
    geo.sideTop = boxOf($('.side')).y
    geo.signsH = $('.side .signs').offsetHeight
    cssVar('--roofh', $('#roof').offsetHeight + 'px')
    cssVar('--kerb', Math.round(16 * u - 8) + 'px')
    cssVar('--rx', (phone ? 0 : $('.terrace').clientWidth) + 'px')
    cssVar('--ry', 16 * u - 13 + 'px')
    drawIcons()
    buildEarth()
    buildSky()
    buildCity()
    buildShaft()
    current = ''
    frame()
    flush(budget)
  }

  /* ---------- drawing ---------- */

  /** Furniture is drawn from the height it is usually seen at. */
  const restingEye = (s: Stage) =>
    s.room === 'roof'
      ? vh * EYE - s.oy
      : s.oh -
        Math.min(
          s.oh * (geo.phone ? 0.68 : 0.62),
          (geo.phone ? 165 : 146) * geo.u,
        )

  function draw(s: Stage) {
    s.drawn = true
    const u = geo.u
    const W = s.ow / u
    const H = s.oh / u
    const D = DEPTH[s.room]
    const t = night && !s.bare ? themes.lit : night ? themes.out : themes.day
    const add = (fn: () => void) => queue.push({ stage: s, draw: fn })
    const scene = new Scene()
    const [shell, furniture] = [div('g'), div('g')]
    s.groups = [shell, furniture]
    s.open.append(shell, furniture)
    if (fade) s.open.style.opacity = '0'
    /* fronts come into view first */
    if (!s.bare) add(() => drawFront(s))
    add(() => {
      furnish(s.room, scene, {
        W,
        H,
        D,
        R: rng(s.room),
        phone: geo.phone,
        camera,
        x0: geo.phone ? 0 : $('.terrace').clientWidth / u,
        shaft: $('.shaft').clientWidth / u,
        el: (selector) => {
          const e = s.el.parentElement?.querySelector(selector)
          if (!e) return undefined
          const b = boxOf(e)
          return {
            x: (b.x - s.ox) / u,
            w: b.w / u,
            y: (s.oy + s.oh - b.y - b.h) / u,
            h: b.h / u,
          }
        },
      })
      const ex = geo.ex - s.ox
      const ey = restingEye(s)
      const depth = D * u
      const flat = (
        face: Face,
        w: number,
        h: number,
        res: number,
        transform: string,
      ) =>
        add(() => {
          const p = piece(w, h, res, (x) => {
            const v = new Flat(x, t, u, W, H, D, face)
            for (const paint of scene.bg) paint(v)
          })
          p.style.transform = transform
          shell.append(p)
        })
      if (!s.bare) {
        const far = geo.D / (geo.D + depth)
        flat(
          'back',
          s.ow,
          s.oh,
          dpr * Math.min(1, far * 1.25),
          `translateZ(${-depth}px)`,
        )
        flat('lft', depth, s.oh, dpr * 0.8, 'rotateY(90deg)')
        flat(
          'rgt',
          depth,
          s.oh,
          dpr * 0.8,
          `translateX(${s.ow}px) rotateY(90deg)`,
        )
        flat('cei', s.ow, depth, dpr * 0.6, 'rotateX(-90deg)')
      }
      flat(
        'flr',
        s.ow,
        depth,
        dpr * 0.85,
        `translateY(${s.oh}px) rotateX(-90deg)`,
      )
      for (const layer of cutouts(scene, geo.phone ? 4 : 5))
        add(() => {
          const viewOn = (x: CanvasRenderingContext2D) =>
            new View(x, t, u, geo.D, ex, ey, 0, s.oh)
          /* only measures, so any context will do */
          const ruler = viewOn({} as CanvasRenderingContext2D)
          const corners = layer.l.flatMap(({ b }) =>
            [b[0], b[1]].flatMap((x) =>
              [b[2], b[3]].flatMap((y) =>
                [b[4], b[5]].map((z) => ruler.p(x, y, z)),
              ),
            ),
          )
          const xs = corners.map((p) => p[0])
          const ys = corners.map((p) => p[1])
          const margin = s.bare ? 400 : 70
          const x0 = Math.floor(Math.max(Math.min(...xs) - 6, -margin))
          const x1 = Math.ceil(Math.min(Math.max(...xs) + 6, s.ow + margin))
          const y0 = Math.floor(Math.max(Math.min(...ys) - 6, -margin))
          const y1 = Math.ceil(Math.min(Math.max(...ys) + 6, s.oh + margin))
          if (x1 <= x0 || y1 <= y0) return
          const part = new Scene()
          part.o = layer.l
          const p = piece(x1 - x0, y1 - y0, dpr, (x) => {
            x.translate(-x0, -y0)
            part.draw(viewOn(x))
          })
          const f = geo.D / (geo.D + layer.z * u)
          p.style.transform = `translate3d(${ex + (x0 - ex) / f}px,${ey + (y0 - ey) / f}px,${-layer.z * u}px) scale(${1 / f})`
          furniture.append(p)
        })
      add(() => {
        if (s.open.style.opacity !== '0') return
        s.open.style.opacity = ''
        arrive(s.open)
        if (s.room === 'roof') root.classList.add('up')
      })
    })
  }

  function drawFront(s: Stage) {
    const t = night ? themes.out : themes.day
    const el = div('front')
    const clip = div('clip')
    const floor = floorById(s.el.closest('.row')?.id ?? '')
    const face = piece(s.w, s.h, dpr * (geo.phone ? 0.85 : 1), (x) =>
      facade(
        {
          room: s.room,
          w: s.w,
          h: s.h,
          slab: s.slab,
          label: floor.ja,
          lit: night,
        },
        x,
        t,
      ),
    )
    clip.append(face)
    el.append(clip, sill(s.ow, s.wall, geo.ex - s.ox, t))
    s.el.append(el)
    if (fade) arrive(el)
    s.front = { el, face }
    frame()
  }

  /** The top of the cut wall. Eye and cut line are fixed to the screen, so it always looks the same. */
  function sill(w: number, x: number, ex: number, t: Theme) {
    const u = geo.u
    const thick = geo.phone ? 22 : 26
    const rise = (CUT - EYE) * vh
    const h = Math.ceil(rise * (1 - geo.D / (geo.D + thick * u))) + 5
    const p = piece(w, h, dpr, (c) => {
      const v = new View(c, t, u, geo.D, ex, h - rise, 0, h)
      v.pl(
        [
          [0, 0, 0],
          [w / u, 0, 0],
          [w / u, 0, thick],
          [0, 0, thick],
        ],
        'g',
        2,
      )
      v.pl(
        [
          [0, 0, thick * 0.45],
          [w / u, 0, thick * 0.45],
        ],
        0,
        0.8,
        1,
      )
    })
    p.classList.add('band')
    p.style.left = x + 'px'
    return p
  }

  function drawIcons() {
    const t = night ? themes.out : themes.day
    for (const box of $$('.ic')) {
      const key = [box.clientWidth, night, dpr].join()
      if (box.dataset.drawn === key || !box.clientWidth) continue
      if (!box.dataset.drawn) arrive(box)
      box.dataset.drawn = key
      const c = paintOn(box.clientWidth, box.clientHeight, dpr, (x) =>
        drawIcon(
          x,
          box.clientWidth,
          box.clientHeight,
          box.dataset.kind as IconKind,
          box.dataset.seed ?? '',
          t,
        ),
      )
      box.replaceChildren(c)
      freeze(c, box)
    }
  }

  /* ---------- lift shaft ---------- */

  function buildShaft() {
    const el = $('.shaft')
    if (geo.phone) {
      el.replaceChildren()
      shaft = null
      return
    }
    const u = geo.u
    const t = night ? themes.lit : themes.day
    const outside = night ? themes.out : themes.day
    const box = boxOf(el)
    const w = el.clientWidth - 20
    const H = box.h
    const D = LIFT_DEPTH * u
    const W = w / u
    const key = [w, H | 0, night, dpr, vh].join()
    if (shaft?.key === key) return
    if (!shaft) arrive(el)

    const open = div('open')
    const group = div('g')
    const weight = div('cw')
    const car = div('car')
    const front = div('front')
    const clip = div('clip')
    const face = div('face')
    car.append(document.createElement('s'))
    open.append(group, weight, car)
    clip.append(face)
    front.append(clip)
    el.replaceChildren(
      open,
      document.createElement('u'),
      document.createElement('u'),
      front,
    )

    const ex = geo.ex - boxOf(open).x
    const wall = (pw: number, ph: number, bg: string, transform: string) => {
      const d = div()
      d.style.cssText = `width:${pw}px;height:${ph}px;background:${bg};transform:${transform}`
      group.append(d)
    }
    /* concrete lifts, and brackets for the rails where `bracket` is set */
    const courses = (n: number, h: number, k: 'p' | 'a' | 'b', bracket = 0) =>
      background(n, h, (x) => {
        x.fillStyle = t.pat[k] ?? t.base[k]
        x.fillRect(0, 0, n, h)
        x.strokeStyle = t.ink
        x.lineWidth = 0.9
        x.beginPath()
        x.moveTo(0, 0.5)
        x.lineTo(n, 0.5)
        x.stroke()
        if (!bracket) return
        x.lineWidth = 4
        x.beginPath()
        x.moveTo(bracket, h * 0.5)
        x.lineTo(bracket + 9 * u, h * 0.5)
        x.stroke()
      })
    const sideWidth = Math.ceil(D / 12) * 12
    wall(w, H, courses(12, 30 * u, 'p'), `translateZ(${-D}px)`)
    wall(D, H, courses(sideWidth, 60 * u, 'a', 50 * u), 'rotateY(90deg)')
    wall(
      D,
      H,
      courses(sideWidth, 60 * u, 'b', 50 * u),
      `translateX(${w}px) rotateY(90deg)`,
    )

    /* a door on every floor */
    for (const row of $$('.row')) {
      const y = boxOf(row).y + row.offsetHeight - box.y
      const h = 130 * u
      const door = piece(w, h, dpr * 0.8, (x) => {
        const v = new Flat(x, t, u, W, 130, LIFT_DEPTH, 'back')
        const P = v.front(LIFT_DEPTH, 0, 130)
        const dw = Math.min(44, W * 0.72)
        const dx = (W - dw) / 2
        P.rect(dx - 4, 26, dw + 8, 104, 'w', L.c)
        P.rect(dx, 30, dw, 100, 'k', L.c)
        P.segs([[W / 2, 30, W / 2, 130]], L.m, 'paper')
        P.rect(dx + 4, 36, dw / 2 - 8, 40, 'g', L.f)
        P.rect(W / 2 + 4, 36, dw / 2 - 8, 40, 'g', L.f)
        P.rect(W / 2 - 15, 2, 30, 19, 'w', L.c)
        P.text(floorById(row.id).no, W / 2, 12, 14, { fill: 'spot' })
        P.rect(0, 127, W, 5, 'k', 0)
      })
      door.style.transform = `translate3d(0,${y - h}px,${-D + 0.5}px)`
      group.append(door)
    }
    for (const x of [3, W - 3])
      wall(3, H, t.ink, `translate3d(${x * u}px,0,${-56 * u}px)`)

    const carHeight = 112 * u
    const carEye = carHeight / 2 - vh * (0.5 - EYE) + 17
    const cabin = piece(w, carHeight + 34, dpr, (c) => {
      const v = new View(c, t, u, geo.D, ex, carEye, 0, carHeight + 17)
      drawCabin(v, W, carHeight / u)
    })
    const label = document.createElement('span')
    label.style.color = t.paper
    car.style.width = w + 'px'
    car.append(cabin, label)
    weight.append(
      piece(14 * u, 72 * u, dpr * 0.7, (x) => {
        const P = new View(x, t, u, 1e9, 0, 0, 0, 72 * u).front(0, 0, 72)
        P.rect(0.6, 0.6, 12.6, 70, 'k', L.c)
        P.segs(
          [...Array(8)].map((_, i) => [1, i * 9 + 5, 13, i * 9 + 5]),
          L.f,
          'paper',
        )
      }),
    )
    weight.style.left = w - 19 * u + 'px'

    const fw = el.clientWidth
    face.style.background = background(fw, 92, (x) => {
      x.fillStyle = outside.paper
      x.fillRect(0, 0, fw, 92)
      x.strokeStyle = outside.ink
      x.lineWidth = 1
      x.beginPath()
      for (let a = 12; a < fw - 8; a += 7) {
        x.moveTo(a + 0.5, 0)
        x.lineTo(a + 0.5, 92)
      }
      x.stroke()
      x.fillStyle = outside.hi
      x.fillRect(4, 42, fw - 8, 7)
      x.lineWidth = 1.3
      x.strokeRect(4, 42, fw - 8, 7)
      x.lineWidth = 1.6
      x.strokeRect(8, -5, fw - 16, 110)
    })
    front.append(sill(w, 5, ex, outside))
    shaft = { key, box, group, ex, car, weight, label, carHeight, front, face }
  }

  function drawCabin(v: View, W: number, height: number) {
    const x = 5
    const w = W - 10
    const X = x + w
    const Y = 112
    const z = 18
    const Z = z + 66
    const faces: Array<[Fill, Array<Point>]> = [
      [
        'w',
        [
          [x, 0, Z],
          [X, 0, Z],
          [X, Y, Z],
          [x, Y, Z],
        ],
      ],
      [
        'a',
        [
          [x, 0, z],
          [x, Y, z],
          [x, Y, Z],
          [x, 0, Z],
        ],
      ],
      [
        'b',
        [
          [X, 0, z],
          [X, Y, z],
          [X, Y, Z],
          [X, 0, Z],
        ],
      ],
      [
        'x',
        [
          [x, 0, z],
          [X, 0, z],
          [X, 0, Z],
          [x, 0, Z],
        ],
      ],
      [
        'w',
        [
          [x, Y, z],
          [X, Y, z],
          [X, Y, Z],
          [x, Y, Z],
        ],
      ],
    ]
    for (const [fill, points] of faces) v.pl(points, fill, L.m)
    const mirror = v.front(Z, x, Y)
    mirror.rect(w * 0.2, 16, w * 0.6, 44, 't', L.f)
    mirror.poly(
      [
        [w * 0.3, 60],
        [w * 0.52, 16],
        [w * 0.6, 16],
        [w * 0.38, 60],
      ],
      'w',
      0,
    )
    v.pl(
      [
        [x + 3, 42, z + 4],
        [x + 3, 42, Z - 3],
        [X - 3, 42, Z - 3],
        [X - 3, 42, z + 4],
      ],
      0,
      2.4,
      1,
    )
    const F = v.front(z, x - 2, Y + 3)
    F.rect(0, 0, w + 4, height + 6, 0, 3.4)
    F.rect(0, 0, w + 4, 13, 'k', L.c)
    F.rect(0, height + 1, w + 4, 5, 'k', L.c)
    F.rect(w - 4, 46, 4, 18, 'k', 0)
    F.circ(w - 2, 51, 0.9, 's', 0)
    F.circ(w - 2, 55, 0.9, 'w', 0)
    F.circ(w - 2, 59, 0.9, 'w', 0)
  }

  /* ---------- around the building ---------- */

  function buildEarth() {
    const e = $('.earth')
    const top = boxOf($('#ssh')).y - boxOf(plot).y
    e.style.top = top + 'px'
    e.style.height = plot.offsetHeight - top + 'px'
    const key = [night, dpr].join()
    if (e.dataset.drawn === key) return
    e.dataset.drawn = key
    const R = rng('soil')
    e.style.background = `${background(330, 330, (x) => {
      x.strokeStyle = x.fillStyle = (night ? themes.out : themes.day).ink
      x.globalAlpha = night ? 0.55 : 0.85
      x.lineWidth = 0.9
      for (let n = 0; n < 8; n++) {
        const i = n < 6 ? n % 3 : n - 6
        const j = Math.floor(n / 3)
        const a = i * 110 + 12 + (j % 2) * 40 + R() * 30
        const b = j * 110 + 16 + R() * 46
        const strokes = 4 + ((R() * 4) | 0)
        const lean = R() < 0.5
        x.beginPath()
        for (let k = 0; k < strokes; k++) {
          x.moveTo(a + k * 6 + (lean ? 0 : 15), b + 15)
          x.lineTo(a + k * 6 + (lean ? 15 : 0), b)
        }
        x.stroke()
      }
      for (let k = 0; k < 34; k++) {
        x.beginPath()
        x.arc(4 + R() * 322, 4 + R() * 322, 0.7 + R() * 0.7, 0, 7)
        x.fill()
      }
    })} var(--paper)`
  }

  /** Everything above the roofs, as one flat picture that lags behind the scroll. */
  function buildSky() {
    const el = $('.sky')
    const hello = boxOf($('.hello'))
    const read = boxOf($('.read'))
    const top = boxOf($('.hello h1')).y
    const text = {
      x: hello.x,
      y: top,
      w: hello.w,
      h: read.y + read.h - top,
    }
    const w = innerWidth
    const h = Math.round(geo.floors.y)
    const key = [w, h, Object.values(text).map(Math.round), night, dpr].join()
    el.style.height = h + 'px'
    if (sky?.key === key) return
    if (!sky) arrive(el)
    const picture = piece(w, h, dpr, (x) =>
      drawSky(x, night ? themes.dim : themes.pale, {
        w,
        h,
        night,
        phone: geo.phone,
        text,
        R: rng('sky'),
        look: dayLook(),
      }),
    )
    el.replaceChildren(picture)
    sky = { key, el: picture, h }
  }

  /** The neighbours: a few fronts with repeating windows, in the same perspective. */
  function buildCity() {
    const el = $('.city')
    cityShown = innerWidth >= WIDE
    el.style.display = cityShown ? '' : 'none'
    if (!cityShown) return
    const base = geo.floors.y
    const ground = marks[marks.length - 1][1]
    const key = [innerWidth, base | 0, ground | 0, night, dpr].join()
    el.style.height = ground + 'px'
    if (city?.key === key) return
    if (!city) arrive(el)
    const t = night ? themes.dim : themes.pale
    const group = div('g')
    el.replaceChildren(group)
    city = { key, group }
    const cx = geo.left + geo.w / 2
    const half = geo.w / 2
    const put = (w: number, h: number, bg: string, transform: string) => {
      const d = div()
      d.style.cssText = `width:${w}px;height:${h}px;background:${bg};transform:${transform};border:1.2px solid ${t.ink}`
      group.append(d)
    }
    const block = (
      x0: number,
      x1: number,
      z0: number,
      z1: number,
      top: number,
      style: 0 | 1 | 2 | 3,
    ) => {
      const w = x1 - x0
      const columns = Math.max(2, Math.round(w / [74, 58, 95, 70][style]))
      const a = w / columns
      const fh = [78, 64, 70, 90][style]
      const rows = 5
      const y = base + top
      const h = ground - y + 200
      const front = background(Math.ceil(w), fh * rows, (c) => {
        const P = new View(c, t, 1, 1e9, 0, 0, 0, fh * rows).front(
          0,
          0,
          fh * rows,
        )
        P.rect(0, 0, w, fh * rows, style === 3 ? 'a' : 'p', 0)
        const dark: Array<Point> = []
        const lit: Array<Point> = []
        const ledges: Array<Point> = []
        const balconies: Array<Point> = []
        for (let j = 0; j < rows; j++) {
          ledges.push([0, j * fh + fh - 10, w, j * fh + fh - 10])
          for (let i = 0; i < columns; i++) {
            const lamp = (i * 7 + j * 13 + style * 5 + i * j) % 11 < 3
            const x = i * a
            ;(lamp ? lit : dark).push([
              x + a * 0.16,
              j * fh + fh * 0.18,
              a * 0.68,
              fh * 0.5,
            ])
            if (style === 2)
              balconies.push([x + 4, j * fh + fh * 0.6, a - 8, fh * 0.26])
          }
        }
        P.segs(ledges, 0.8)
        P.rects(dark, style === 1 ? 'c' : 't', 0.8)
        P.rects(lit, night ? 's' : 't', 0.8)
        P.segs(
          [...dark, ...lit].map(([x, y1, ww, hh]) => [
            x + ww / 2,
            y1,
            x + ww / 2,
            y1 + hh,
          ]),
          0.7,
        )
        P.rects(balconies, 'w', 0.8)
        P.segs(
          balconies.flatMap(([x, y1, ww, hh]) =>
            [...Array(8)].map((_, i) => [
              x + (ww * i) / 8,
              y1,
              x + (ww * i) / 8,
              y1 + hh,
            ]),
          ),
          0.5,
        )
      })
      /* the dots repeat every 12 px, so the tile must too */
      const sh = fh % 12 ? fh * 6 : fh
      const side = background(12, sh, (c) => {
        c.fillStyle = t.pat.b ?? t.base.b
        c.fillRect(0, 0, 12, sh)
        c.strokeStyle = t.ink
        c.lineWidth = 0.7
        c.beginPath()
        for (let line = 0; line < sh; line += fh) {
          c.moveTo(0, line + 0.5)
          c.lineTo(12, line + 0.5)
        }
        c.stroke()
      })
      put(
        z1 - z0,
        h,
        side,
        `translate3d(${cx + (x1 < 0 ? x1 : x0)}px,${y}px,${-z0}px) rotateY(90deg)`,
      )
      put(
        w,
        z1 - z0,
        t.hi,
        `translate3d(${cx + x0}px,${y}px,${-z0}px) rotateX(-90deg)`,
      )
      put(w, h, front, `translate3d(${cx + x0}px,${y}px,${-z0}px)`)
    }
    block(-half - 900, -half - 120, 640, 900, 60, 3)
    block(half + 120, half + 1100, 640, 900, -90, 3)
    block(-half - 420, -half - 40, 110, 520, 330, 0)
    block(half + 44, half + 330, 90, 520, 150, 2)
    block(-half - 980, -half - 440, 60, 420, 690, 1)
    block(half + 350, half + 900, 60, 460, 560, 0)
  }

  /** The birthday guest peeks in, ducks from the mouse and never sits on a sign. */
  function peek(sy: number) {
    if (!cornerEl || !corner.loaded) return
    let show = sy < 12
    if (innerWidth >= WIDE) {
      const signsTop = Math.max(18, geo.sideTop - sy)
      const clear = signsTop + geo.signsH < vh - 300 || signsTop > vh
      show = clear && !corner.mouseNear
    }
    if (show === corner.shown) return
    corner.shown = show
    cornerEl.classList.toggle('in', show)
  }

  /* ---------- scrolling: nothing here reads layout, nothing here draws ---------- */

  function frame() {
    const sy = scrollY
    const still = reduce.matches
    const eye = (still ? 0 : sy) + vh * EYE
    const cutY = sy + vh * CUT
    last = sy
    for (const s of stages) {
      const top = sy - s.top
      const a = -top
      const b = a + s.h
      if (a < vh * 1.75 && b > -vh * 0.7) {
        if (!s.near) {
          s.near = true
          s.el.classList.add('near')
        }
        if (!s.drawn) {
          draw(s)
          kick()
        }
      } else if (s.near && (a > vh * 2.9 || b < -vh * 1.9)) {
        s.near = false
        s.el.classList.remove('near')
      }
      if (!s.drawn || a > vh * 1.1 || b < -vh * 0.1) continue
      if (s.front) {
        const c = Math.max(0, cutY - s.top)
        if (c >= s.h || still) set(s.front.el, 'visibility', 'hidden')
        else {
          set(s.front.el, 'visibility', 'visible')
          set(s.front.el, 'transform', `translateY(${c}px)`)
          set(s.front.face, 'transform', `translateY(${-c}px)`)
          if (!c) continue
        }
      }
      const m = eyeAt(geo.ex - s.ox, still ? restingEye(s) : eye - s.oy)
      for (const g of s.groups) set(g, 'transform', m)
    }
    if (sky && sy < sky.h)
      set(sky.el, 'transform', `translateY(${still ? 0 : sy * 0.3}px)`)
    if (city && cityShown) set(city.group, 'transform', eyeAt(geo.ex, eye))
    peek(sy)
    if (shaft && sy + vh > shaft.box.y) {
      const { box, carHeight } = shaft
      const mid = Math.min(
        box.h - carHeight / 2 - 6,
        Math.max(carHeight / 2 + 30, sy + vh * 0.5 - box.y),
      )
      const shaftEye = still ? box.h * 0.1 : eye - box.y
      set(shaft.group, 'transform', eyeAt(shaft.ex, shaftEye))
      set(shaft.car, 'transform', `translateY(${mid - carHeight / 2 - 17}px)`)
      set(
        shaft.weight,
        'transform',
        `translateY(${box.h - mid - 36 * geo.u}px)`,
      )
      const c = Math.max(0, cutY - box.y)
      set(shaft.front, 'transform', `translateY(${Math.min(c, box.h + 40)}px)`)
      set(shaft.face, 'transform', `translateY(${-c}px)`)
      set(shaft.front, 'visibility', c >= box.h ? 'hidden' : 'visible')
    }
    const y = cutY - geo.floors.y
    const cutting = !still && y > 0 && y < geo.floors.h
    set(cut, 'visibility', cutting ? 'visible' : 'hidden')
    if (cutting) set(cut, 'transform', `translateY(${y}px)`)
    let id: FloorId = 'roof'
    for (const [floor, top] of marks) if (top - sy < vh * 0.5) id = floor
    if (id !== current) {
      current = id
      if (shaft) shaft.label.textContent = floorById(id).no
      onFloor(id)
    }
  }

  /** Drawing jobs run a few milliseconds at a time, what's on screen first. */
  function flush(ms: number) {
    const start = performance.now()
    const onScreen = ({ stage: s }: { stage: Stage }) =>
      s.top < scrollY + vh && s.top + s.h > scrollY
    /* the roof stands in the open; rooms may still hide behind their fronts */
    const next = () => {
      const open = queue.findIndex((job) => job.stage.bare && onScreen(job))
      return Math.max(0, open < 0 ? queue.findIndex(onScreen) : open)
    }
    do {
      const job = queue.splice(next(), 1)[0] as
        | (typeof queue)[number]
        | undefined
      job?.draw()
    } while (queue.length && performance.now() - start < ms)
    if (queue.length) kick()
  }
  let drawRaf = 0
  function kick() {
    drawRaf ||= requestAnimationFrame(() => {
      drawRaf = 0
      flush(5)
      last = -1
      ask()
    })
  }
  let frameRaf = 0
  function ask() {
    frameRaf ||= requestAnimationFrame(() => {
      frameRaf = 0
      if (ready && scrollY !== last) frame()
    })
  }

  /* ---------- events ---------- */

  addEventListener('scroll', ask, { passive: true, signal })
  let resizeTimer: ReturnType<typeof setTimeout> | undefined
  const relayoutSoon = () => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => ready && relayout(8), 120)
  }
  let width = innerWidth
  addEventListener(
    'resize',
    () => {
      if (innerWidth !== width) {
        width = innerWidth
        relayoutSoon()
        return
      }
      /* only a phone's address bar moved */
      vh = innerHeight
      last = -1
      ask()
    },
    { signal },
  )
  reduce.addEventListener('change', relayoutSoon, { signal })
  /* late fonts and wrapping text move the floors */
  const sizes = new ResizeObserver(relayoutSoon)
  sizes.observe($('.floors'))
  sizes.observe($('#roof'))
  const theme = new MutationObserver(() => {
    if (!ready || isNight() === night) return
    fade = false
    relayout(1e4)
    fade = true
    if (!night || reduce.matches) return
    /* the lamps come on one floor after the other */
    stages
      .filter((s) => !s.bare && s.top < scrollY + vh && s.top + s.h > scrollY)
      .forEach(({ open }, i) => {
        open.style.setProperty('--fd', i * 0.28 + 's')
        open.classList.add('flick')
        setTimeout(() => open.classList.remove('flick'), 1600)
      })
  })
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  if (cornerEl) {
    const img = cornerEl.querySelector('img')
    img
      ?.decode()
      .then(() => {
        corner.loaded = true
        last = -1
        ask()
      })
      .catch(() => {})
    addEventListener(
      'mousemove',
      (e) => {
        const near = e.clientX < SHY_PX && e.clientY > innerHeight - SHY_PX
        if (near === corner.mouseNear) return
        corner.mouseNear = near
        peek(scrollY)
      },
      { passive: true, signal },
    )
  }

  void cameraDrawing().then((img) => {
    if (signal.aborted) return
    camera = img
    drawWithFonts(() => {
      /* a second call means the fonts came late: letter everything again */
      if (ready) {
        stages.forEach(wipe)
        if (shaft) shaft.key = ''
      }
      ready = true
      relayout(8)
    }, signal)
  })

  return () => {
    stop.abort()
    sizes.disconnect()
    theme.disconnect()
    clearTimeout(resizeTimer)
    cancelAnimationFrame(drawRaf)
    cancelAnimationFrame(frameRaf)
    stages.forEach(wipe)
    $('.shaft').replaceChildren()
    $('.city').replaceChildren()
    $('.sky').replaceChildren()
    root.classList.remove('up')
  }
}
