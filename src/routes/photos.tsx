import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { PageShell } from '../components/PageShell'
import { PhotoAlbum } from '../components/PhotoAlbum'
import { PhotoAlbums } from '../components/PhotoAlbums'
import { PhotoCredit } from '../components/PhotoCredit'
import { PhotoRails } from '../components/PhotoRails'
import { getRandomPhotos, getWebAlbums } from '../lib/photos'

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
  loader: async () => {
    const [{ photos }, { albums }] = await Promise.all([
      getRandomPhotos(),
      getWebAlbums(),
    ])
    return { photos, albums }
  },
  // Opening an album only changes the search, so keep the photos on the wall.
  // Their signed links live about five minutes; reload before that.
  staleTime: 4 * 60 * 1000,
  component: PhotosPage,
})

function PhotosPage() {
  const { photos, albums } = Route.useLoaderData()
  const { album: albumId } = Route.useSearch()
  const navigate = useNavigate()
  const album = albums.find((a) => a.id === albumId)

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
            {albums.length > 0 &&
              `${albums.length} album${albums.length === 1 ? '' : 's'} so far. `}
            They all live on my own PicHaus.
          </p>
          <PhotoCredit />
        </>
      }
    >
      {album ? (
        <div className="page-width">
          <PhotoAlbum key={album.id} album={album} />
        </div>
      ) : (
        <>
          {photos.length > 0 && <PhotoRails photos={photos} />}
          <div className="page-width">
            <PhotoAlbums albums={albums} />
          </div>
        </>
      )}
    </PageShell>
  )
}
