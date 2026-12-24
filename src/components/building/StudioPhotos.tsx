import { useEffect, useRef, useState } from 'react'
import { PhotoCredit } from '../PhotoCredit'
import { PhotoRails } from '../PhotoRails'
import type { PichausPhoto } from '@/lib/photos'
import { getRandomPhotos } from '@/lib/photos'

/**
 * Random photos from PicHaus. They are asked for only when the reader comes
 * near, because their links expire after about five minutes.
 */
export function StudioPhotos() {
  const ref = useRef<HTMLDivElement>(null)
  const [photos, setPhotos] = useState<Array<PichausPhoto> | null>(null)

  useEffect(() => {
    let gone = false
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        near.disconnect()
        getRandomPhotos()
          .then((r) => !gone && setPhotos(r.photos))
          .catch(() => !gone && setPhotos([]))
      },
      { rootMargin: '1000px 0px' },
    )
    near.observe(ref.current!)
    return () => {
      gone = true
      near.disconnect()
    }
  }, [])

  return (
    <div ref={ref} className="studio-photos">
      {photos?.length === 0 ? (
        <p className="no-photos">
          The photos aren't loading right now. Please try again in a bit.
        </p>
      ) : (
        <PhotoRails photos={photos ?? []} />
      )}
      <PhotoCredit />
    </div>
  )
}
