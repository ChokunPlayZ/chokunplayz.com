import { Scene, View, dpr, prepareThemes, rng, themes } from './ink'
import { DEPTH, furnish } from './rooms'
import type { RoomName } from './rooms'

/** Canvas text needs its fonts before the first stroke; nothing waits longer than this. */
const FONT_WAIT_MS = 1500

/** Loads the fonts the drawings write with. False while their styles are still missing. */
async function loadFonts(): Promise<boolean> {
  try {
    const fonts = await Promise.all([
      document.fonts.load('900 20px "Zen Kaku Gothic New"', '新刊'),
      document.fonts.load('400 20px "Dela Gothic One"', 'R1'),
    ])
    return fonts.every((faces) => faces.length > 0)
  } catch {
    return false
  }
}

/** Lets a finished drawing fade in instead of popping up. */
export function arrive(el: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
  el.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 320,
    easing: 'ease-out',
  })
}

/** Calls `draw` with the fonts ready, or once now and again when they come in late. */
export function drawWithFonts(draw: () => void, signal: AbortSignal) {
  let done = false
  const attempt = async () => {
    const loaded = await loadFonts()
    if (signal.aborted || done) return
    if (!loaded) return
    done = true
    draw()
  }
  void attempt()
  document.fonts.addEventListener('loadingdone', () => void attempt(), {
    signal,
  })
  setTimeout(() => {
    if (!signal.aborted && !done) draw()
  }, FONT_WAIT_MS)
}

let camera: Promise<HTMLImageElement | undefined> | undefined
/** The drawing of the camera that stands on the studio's tripod. */
export function cameraDrawing(): Promise<HTMLImageElement | undefined> {
  camera ??= new Promise((done) => {
    const img = new Image()
    img.onload = () => done(img)
    img.onerror = () => done(undefined)
    img.src = '/building/camera.webp'
  })
  return camera
}

/** Draws a whole room as one still picture, for pages outside the building. */
export function drawRoom(
  canvas: HTMLCanvasElement,
  room: RoomName,
  night: boolean,
  cameraPicture?: HTMLImageElement,
) {
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h) return
  prepareThemes()
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const phone = innerWidth < 700
  /* a room is about 230 cm high, so the strip's height sets the scale */
  const unit = h / 230
  const size = {
    W: w / unit,
    H: 230,
    D: DEPTH[room],
    R: rng(room),
    phone,
    el: () => undefined,
    camera: cameraPicture,
  }
  const scene = new Scene()
  furnish(room, scene, size)
  scene.draw(
    new View(
      ctx,
      night ? themes.lit : themes.day,
      unit,
      phone ? 520 : 900,
      w * 0.46,
      h * 0.36,
      0,
      h,
    ),
  )
}
