import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Suspense, use, useEffect } from 'react'
import { PageShell } from '../components/PageShell'
import { PhotoAlbum } from '../components/PhotoAlbum'
import { PhotoAlbums } from '../components/PhotoAlbums'
import { PhotoCredit } from '../components/PhotoCredit'
import { PhotoRails } from '../components/PhotoRails'
import { getRandomPhotos, getWebAlbums } from '../lib/photos'
import type { PichausAlbum, PichausPhoto } from '../lib/photos'

interface Wall {
  photos: Array<PichausPhoto>
  albums: Array<PichausAlbum>
}

async function loadWall(): Promise<Wall> {
  const [{ photos }, { albums }] = await Promise.all([
    getRandomPhotos(),
    getWebAlbums(),
  ])
  return { photos, albums }
}

export const Route = createFileRoute('/photos')({
  head: () => ({
    meta: [
      { title: 'Photos, Chokun' },
      { name: 'robots', content: 'noimageindex' },
      { property: 'og:image', content: '' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    album: typeof search.album === 'string' ? search.album : undefined,
  }),
  // The server sends the page with its photos. In the browser the page opens at
  // once and the photos follow.
  loader: async (): Promise<{ wall: Wall | Promise<Wall> }> => ({
    wall:
      typeof window === 'undefined'
        ? await loadWall()
        : loadWall().catch(() => ({ photos: [], albums: [] })),
  }),
  // Opening an album only changes the search, so keep the photos on the wall.
  // Their signed links live about five minutes; reload before that.
  staleTime: 4 * 60 * 1000,
  preloadStaleTime: 4 * 60 * 1000,
  component: PhotosPage,
})

const useWall = () => {
  const { wall } = Route.useLoaderData()
  return wall instanceof Promise ? use(wall) : wall
}

function AlbumCount() {
  const { albums } = useWall()
  if (!albums.length) return null
  return `${albums.length} album${albums.length === 1 ? '' : 's'} so far. `
}

function PhotoWall({ albumId }: { albumId: string | undefined }) {
  const { photos, albums } = useWall()
  const album = albums.find((a) => a.id === albumId)
  if (album)
    return (
      <div className="page-width">
        <PhotoAlbum key={album.id} album={album} />
      </div>
    )
  return (
    <>
      {photos.length > 0 && <PhotoRails photos={photos} />}
      <div className="page-width">
        <PhotoAlbums albums={albums} />
      </div>
    </>
  )
}

function PhotosPage() {
  const { album: albumId } = Route.useSearch()
  const navigate = useNavigate()

  // Escape goes one step back: album, all albums, building.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return
      if (albumId) navigate({ to: '/photos', search: { album: undefined } })
      else navigate({ to: '/' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [albumId, navigate])

  return (
    <PageShell
      floor="photos"
      room="studio"
      title="My photos"
      intro={
        <>
          <p>
            <Suspense>
              <AlbumCount />
            </Suspense>
            They all live on my own PicHaus.
          </p>
          <PhotoCredit />
        </>
      }
    >
      {/* the empty rows keep the photos' place */}
      <Suspense fallback={albumId ? null : <PhotoRails photos={[]} />}>
        <PhotoWall albumId={albumId} />
      </Suspense>
    </PageShell>
  )
}
