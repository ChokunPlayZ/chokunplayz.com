import { useEffect, useMemo, useRef, useState } from 'react'
import { averageColor, fadeIn } from '../lib/fadeIn'
import {
  fallbackToProxy,
  getPhotoThumbnailUrl,
  toViewerPhoto,
} from '../lib/photos'
import { PhotoViewer } from './PhotoViewer'
import type { PichausPhoto } from '../lib/photos'

const ROWS = 3
/** Pictures in one serving. Phones get fewer, to keep their memory free. */
const SERVING = 48
const PHONE_SERVING = 18
const SPEED_PX_PER_S = 22
/** A new serving waits this long for its pictures before it moves in anyway. */
const SERVE_WAIT_MS = 4000

interface Row {
  photos: Array<PichausPhoto>
  /** Width of the row when it is 1 px high, without gaps. */
  aspect: number
}

const aspectOf = (p: PichausPhoto) =>
  p.width && p.height ? p.width / p.height : 1

/** Deals photos over the rows so that all rows come out about equally long. */
function dealRows(photos: Array<PichausPhoto>): Array<Row> {
  const rows: Array<Row> = Array.from({ length: ROWS }, () => ({
    photos: [],
    aspect: 0,
  }))
  for (const photo of photos) {
    const shortest = rows.reduce((a, b) => (b.aspect < a.aspect ? b : a))
    shortest.photos.push(photo)
    shortest.aspect += aspectOf(photo)
  }
  return rows.filter((r) => r.photos.length > 0)
}

function shuffled<T>(list: Array<T>): Array<T> {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * Rows of random photos drifting past, whole and unaltered. They only move
 * while they are on screen. 替玉 (kaedama) is the extra serving of noodles you
 * ask for at a ramen counter; here it brings another serving of photos.
 */
export function PhotoRails({ photos }: { photos: Array<PichausPhoto> }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{
    width: number
    row: number
    gap: number
  } | null>(null)
  const [serving, setServing] = useState<{
    photos: Array<PichausPhoto>
    fresh: boolean
  } | null>(null)
  const [serve, setServe] = useState(false)
  const [still, setStill] = useState(false)
  const [open, setOpen] = useState<PichausPhoto | null>(null)

  useEffect(() => {
    const host = hostRef.current!
    const measure = () => {
      const css = getComputedStyle(host)
      setSize({
        width: host.clientWidth,
        row: parseFloat(css.getPropertyValue('--rh')),
        gap: parseFloat(css.rowGap),
      })
    }
    measure()
    let width = host.clientWidth
    const ro = new ResizeObserver(() => {
      if (host.clientWidth === width) return
      width = host.clientWidth
      measure()
    })
    ro.observe(host)
    const onScreen = new IntersectionObserver((entries) =>
      host.classList.toggle('play', entries[entries.length - 1].isIntersecting),
    )
    onScreen.observe(host)
    return () => {
      ro.disconnect()
      onScreen.disconnect()
    }
  }, [])

  const count = () => (window.innerWidth < 700 ? PHONE_SERVING : SERVING)
  useEffect(() => {
    setServing({ photos: photos.slice(0, count()), fresh: false })
  }, [photos])

  const rows = useMemo(() => dealRows(serving?.photos ?? []), [serving])

  const another = async () => {
    if (serve) return
    setServe(true)
    const next = shuffled(photos).slice(0, count())
    const loaded = Promise.all(
      next.map((p) => {
        const img = new Image()
        img.src = getPhotoThumbnailUrl(p)
        return img.decode().catch(() => {})
      }),
    )
    await Promise.race([
      loaded,
      new Promise((done) => setTimeout(done, SERVE_WAIT_MS)),
    ])
    setServing({ photos: next, fresh: true })
    setServe(false)
  }

  return (
    <div className="rails-wall">
      <div
        ref={hostRef}
        className={`rails ${still ? 'stop' : ''} ${serving?.fresh ? 'fresh' : ''}`}
        role="group"
        aria-label="Random photos"
      >
        {size &&
          rows.map((row, i) => {
            const width = row.aspect * size.row + row.photos.length * size.gap
            const copies = Math.ceil(size.width / width) + 1
            return (
              <div
                key={row.photos[0].id}
                className={i % 2 ? 'rail back' : 'rail'}
                style={
                  {
                    '--w': `${width}px`,
                    '--t': `${Math.round(width / SPEED_PX_PER_S)}s`,
                  } as React.CSSProperties
                }
              >
                {Array.from({ length: copies }, (_, copy) =>
                  row.photos.map((photo, k) => (
                    <button
                      key={`${copy}-${photo.id}`}
                      type="button"
                      className="shot"
                      style={
                        {
                          '--k': k % 8,
                          backgroundColor: averageColor(photo.blurhash),
                        } as React.CSSProperties
                      }
                      /* the copies only fill the loop */
                      tabIndex={copy ? -1 : undefined}
                      aria-hidden={copy ? true : undefined}
                      aria-label={`${photo.album.title}, open larger`}
                      onClick={() => setOpen(photo)}
                    >
                      <img
                        ref={fadeIn}
                        src={getPhotoThumbnailUrl(photo)}
                        onError={fallbackToProxy(photo.id, 'thumb')}
                        style={{ width: aspectOf(photo) * size.row }}
                        height={size.row}
                        alt=""
                        decoding="async"
                        draggable={false}
                      />
                    </button>
                  )),
                )}
              </div>
            )
          })}
      </div>
      <div className="serve">
        <button
          type="button"
          className="kaedama"
          lang="ja"
          aria-label="替玉: another serving of photos"
          aria-busy={serve}
          onClick={another}
        >
          替玉
        </button>
        <span>Another serving</span>
        <button
          type="button"
          className="btn hold"
          aria-pressed={still}
          onClick={() => setStill(!still)}
        >
          {still ? 'Let them run' : 'Hold still'}
        </button>
      </div>
      <PhotoViewer
        photo={open && toViewerPhoto(open)}
        onClose={() => setOpen(null)}
      />
    </div>
  )
}
