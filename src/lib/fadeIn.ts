const BASE83 =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#$%*+,-.:;=?@[]^_{|}~'

/** The average colour of a photo. A blurhash spells it out in characters 2 to 5. */
export function averageColor(blurhash: string | undefined): string | undefined {
  if (!blurhash || blurhash.length < 6) return undefined
  let rgb = 0
  for (const c of blurhash.slice(2, 6)) rgb = rgb * 83 + BASE83.indexOf(c)
  if (rgb < 0 || rgb > 0xffffff) return undefined
  return '#' + rgb.toString(16).padStart(6, '0')
}

/**
 * A ref for pictures: one that is still on its way fades in once it is ready
 * to show, instead of popping up. Pictures the browser already has stay put.
 */
export function fadeIn(img: HTMLImageElement | null) {
  if (!img || img.complete) return
  const show = () => img.classList.remove('loading')
  img.classList.add('loading')
  img.addEventListener('load', () => void img.decode().then(show, show), {
    once: true,
  })
}
