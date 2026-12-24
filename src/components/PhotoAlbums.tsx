import { Link } from '@tanstack/react-router'
import { blurBehind, fadeIn } from '../lib/fadeIn'
import {
  PHOTO_TIME_ZONE,
  fallbackToProxy,
  getPhotoThumbnailUrl,
} from '../lib/photos'
import type { PichausAlbum } from '../lib/photos'

const NO_YEAR = 'Undated'

const eventDatePart = (
  album: PichausAlbum,
  options: Intl.DateTimeFormatOptions,
) =>
  album.eventDate
    ? new Date(album.eventDate * 1000).toLocaleDateString('en-GB', {
        ...options,
        timeZone: PHOTO_TIME_ZONE,
      })
    : null

/** Newest year first, albums without a date last. Albums keep their order. */
export function groupByYear(albums: Array<PichausAlbum>) {
  const years = new Map<string, Array<PichausAlbum>>()
  for (const album of albums) {
    const year = eventDatePart(album, { year: 'numeric' }) ?? NO_YEAR
    const list = years.get(year)
    if (list) list.push(album)
    else years.set(year, [album])
  }
  return [...years].sort(([a], [b]) => {
    if (a === NO_YEAR) return 1
    if (b === NO_YEAR) return -1
    return Number(b) - Number(a)
  })
}

function AlbumLine({ album }: { album: PichausAlbum }) {
  const cover = album.coverPhoto
  const date = eventDatePart(album, { day: 'numeric', month: 'short' })
  const facts = [
    album.location,
    album.photoCount
      ? `${album.photoCount} photo${album.photoCount === 1 ? '' : 's'}`
      : null,
  ].filter(Boolean)
  return (
    <li>
      <Link to="/photos" search={{ album: album.id }}>
        <span className="cover">
          {cover && (
            <span style={blurBehind(cover.blurhash)}>
              <img
                ref={fadeIn}
                src={getPhotoThumbnailUrl(cover)}
                onError={fallbackToProxy(cover.id, 'thumb')}
                width={cover.width || undefined}
                height={cover.height || undefined}
                alt=""
                loading="lazy"
                decoding="async"
              />
            </span>
          )}
        </span>
        <span className="album-text">
          {date && <time>{date}</time>}
          <b>{album.title}</b>
          {facts.length > 0 && <small>{facts.join(', ')}</small>}
        </span>
      </Link>
    </li>
  )
}

/** Every album in one ledger, by year. */
export function PhotoAlbums({ albums }: { albums: Array<PichausAlbum> }) {
  if (albums.length === 0)
    return (
      <p className="no-photos">
        The albums aren't loading right now. Please try again in a bit.
      </p>
    )
  return (
    <div className="ledger">
      {groupByYear(albums).map(([year, list]) => (
        <section key={year} aria-label={year}>
          <h2>{year}</h2>
          <ol>
            {list.map((album) => (
              <AlbumLine key={album.id} album={album} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
