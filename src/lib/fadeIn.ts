const BASE83 =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#$%*+,-.:;=?@[]^_{|}~'

/** Size of the decoded picture. The browser stretches it, which keeps it soft. */
const W = 12
const H = 9
/** The waves a blurhash is made of, up to 9 each way: [wave][pixel]. */
const waves = (size: number) =>
  Array.from({ length: 9 }, (_, wave) =>
    Array.from({ length: size }, (__, p) =>
      Math.cos((Math.PI * (p + 0.5) * wave) / size),
    ),
  )
const ACROSS = waves(W)
const DOWN = waves(H)

const toLinear = (v: number) =>
  v <= 0.04045 * 255 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4
const toSrgb = (v: number) => {
  const c = Math.min(1, Math.max(0, v))
  return Math.round(
    255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055),
  )
}

/** A blurhash (https://blurha.sh) as a tiny BMP, which needs no canvas. */
function decode(hash: string): string | undefined {
  const digits = Array.from(hash, (c) => BASE83.indexOf(c))
  const read = (from: number, to: number) =>
    digits.slice(from, to).reduce((sum, d) => sum * 83 + d, 0)
  const nx = (digits[0] % 9) + 1
  const ny = Math.floor(digits[0] / 9) + 1
  if (digits.includes(-1) || hash.length !== 4 + 2 * nx * ny) return undefined

  const average = read(2, 6)
  const strongest = (digits[1] + 1) / 166
  const wave = (q: number) => Math.sign(q - 9) * ((q - 9) / 9) ** 2 * strongest
  const parts = [
    [average >> 16, (average >> 8) & 255, average & 255].map(toLinear),
  ]
  for (let i = 1; i < nx * ny; i++) {
    const v = read(4 + i * 2, 6 + i * 2)
    parts.push([Math.floor(v / 361), Math.floor(v / 19) % 19, v % 19].map(wave))
  }

  const bytes = new Uint8Array(54 + W * H * 3)
  const head = new DataView(bytes.buffer)
  bytes.set([0x42, 0x4d])
  head.setUint32(2, bytes.length, true)
  head.setUint32(10, 54, true)
  head.setUint32(14, 40, true)
  head.setInt32(18, W, true)
  head.setInt32(22, H, true)
  head.setUint16(26, 1, true)
  head.setUint16(28, 24, true)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let i = 0; i < parts.length; i++)
          sum += parts[i][c] * ACROSS[i % nx][x] * DOWN[Math.floor(i / nx)][y]
        /* BMP rows run from the bottom up, its colours blue first */
        bytes[54 + ((H - 1 - y) * W + x) * 3 + 2 - c] = toSrgb(sum)
      }
  return `url("data:image/bmp;base64,${btoa(String.fromCharCode(...bytes))}")`
}

const decoded = new Map<string, string | undefined>()

/** Styles that hold a photo's place with its blurhash until it has loaded. */
export function blurBehind(
  hash: string | null | undefined,
): React.CSSProperties | undefined {
  if (!hash) return undefined
  if (!decoded.has(hash)) decoded.set(hash, decode(hash))
  const image = decoded.get(hash)
  return image
    ? { backgroundImage: image, backgroundSize: '100% 100%' }
    : undefined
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
