import { JustifiedLayout } from '@immich/justified-layout-wasm'
import { Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { averageColor, fadeIn } from '../lib/fadeIn'
import {
  fallbackToProxy,
  formatPhotoDate,
  getAlbumPhotos,
  getAlbumShareLink,
  getPhotoThumbnailUrl,
  toViewerPhoto,
} from '../lib/photos'
import { PhotoCredit } from './PhotoCredit'
import { PhotoViewer } from './PhotoViewer'
import type { PichausAlbum, PichausPhoto } from '../lib/photos'

const PAGE_SIZE = 50
/** Load the next page this far before the end comes into view. */
const LOAD_AHEAD = '800px'

/** All photos whole, in rows that fill the page. */
function PhotoGrid({
  photos,
  onOpen,
}: {
  photos: Array<PichausPhoto>
  onOpen: (photo: PichausPhoto) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const layout = useMemo(() => {
    if (!width || !photos.length) return null
    const aspectRatios = new Float32Array(
      photos.map((p) => (p.width && p.height ? p.width / p.height : 1)),
    )
    return new JustifiedLayout(aspectRatios, {
      rowHeight: width < 700 ? 150 : 240,
      rowWidth: width,
      spacing: width < 700 ? 6 : 10,
      /* few photos fit across a phone, so rows need more freedom to fill it */
      heightTolerance: width < 700 ? 0.45 : 0.15,
    })
  }, [photos, width])

  return (
    <div
      ref={ref}
      className="photo-grid"
      style={{ height: layout?.containerHeight ?? 0 }}
    >
      {layout &&
        photos.map((photo, i) => {
          const { top, left, width: w, height } = layout.getPosition(i)
          return (
            <button
              key={photo.id}
              type="button"
              className="shot"
              style={{
                top,
                left,
                width: w,
                height,
                backgroundColor: averageColor(photo.blurhash),
              }}
              aria-label={`Photo ${i + 1}, open larger`}
              onClick={() => onOpen(photo)}
            >
              <img
                ref={fadeIn}
                src={getPhotoThumbnailUrl(photo)}
                onError={fallbackToProxy(photo.id, 'thumb')}
                alt=""
                loading="lazy"
                decoding="async"
              />
            </button>
          )
        })}
    </div>
  )
}

/** One album. Mount it with the album's id as key, so it starts afresh. */
export function PhotoAlbum({ album }: { album: PichausAlbum }) {
  const [photos, setPhotos] = useState<Array<PichausPhoto>>([])
  const [total, setTotal] = useState(album.photoCount || null)
  /** The page to load next, or null when there are no more. */
  const [nextPage, setNextPage] = useState<number | null>(1)
  const [failed, setFailed] = useState(false)
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const [open, setOpen] = useState<PichausPhoto | null>(null)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let gone = false
    getAlbumShareLink({ data: { albumId: album.id } })
      .then((r) => !gone && setShareUrl(r.url))
      .catch(() => {})
    return () => {
      gone = true
    }
  }, [album.id])

  /* The observer is made again after every page, so it fires at once when the
     end is still in view and the album keeps filling the screen. */
  useEffect(() => {
    if (nextPage === null || failed) return
    let gone = false
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        observer.disconnect()
        getAlbumPhotos({
          data: { albumId: album.id, page: nextPage, limit: PAGE_SIZE },
        })
          .then((r) => {
            if (gone) return
            if (r.error !== null) {
              setFailed(true)
              return
            }
            setPhotos((before) => {
              const known = new Set(before.map((p) => p.id))
              return [...before, ...r.photos.filter((p) => !known.has(p.id))]
            })
            if (r.total !== null) setTotal(r.total)
            setNextPage(r.hasMore && r.photos.length > 0 ? nextPage + 1 : null)
          })
          .catch(() => !gone && setFailed(true))
      },
      { rootMargin: LOAD_AHEAD },
    )
    observer.observe(end.current!)
    return () => {
      gone = true
      observer.disconnect()
    }
  }, [album.id, nextPage, failed])

  const facts = [
    album.eventDate ? formatPhotoDate(album.eventDate) : null,
    album.location,
    total ? `${total} photo${total === 1 ? '' : 's'}` : null,
  ].filter(Boolean)

  return (
    <section className="album">
      <header>
        <Link className="lk" to="/photos" search={{ album: undefined }}>
          All albums
        </Link>
        <h2>{album.title}</h2>
        <p>{facts.join(', ')}</p>
        <PhotoCredit />
        {shareUrl && (
          <a
            className="lk"
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in PicHaus
          </a>
        )}
      </header>
      <PhotoGrid photos={photos} onOpen={setOpen} />
      {failed ? (
        <p className="no-photos" role="status">
          I couldn't load {photos.length ? 'more photos' : 'this album'}.{' '}
          <button
            type="button"
            className="btn"
            onClick={() => setFailed(false)}
          >
            Try again
          </button>
        </p>
      ) : nextPage !== null ? (
        <p className="no-photos" role="status">
          Loading photos
        </p>
      ) : (
        photos.length === 0 && (
          <p className="no-photos">There are no photos in this album yet.</p>
        )
      )}
      <div ref={end} />
      <PhotoViewer
        photo={open && toViewerPhoto(open)}
        onClose={() => setOpen(null)}
      />
    </section>
  )
}
