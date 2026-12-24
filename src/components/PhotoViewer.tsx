import { useEffect, useRef } from 'react'
import { formatPhotoDate } from '../lib/photos'

export interface ViewerPhoto {
  src: string
  /** A smaller copy that is already loaded, shown until `src` arrives. */
  preview?: string
  width: number
  height: number
  title: string
  /** Unix timestamp in seconds. */
  dateTaken?: number | null
  alt?: string
  onError?: React.ReactEventHandler<HTMLImageElement>
}

/** Shows one whole photo over the page. */
export function PhotoViewer({
  photo,
  onClose,
}: {
  photo: ViewerPhoto | null
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current!
    if (photo && !dialog.open) dialog.showModal()
    else if (!photo && dialog.open) dialog.close()
  }, [photo])

  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-label="Photo"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {photo && (
        <>
          <img
            key={photo.src}
            src={photo.src}
            width={photo.width || undefined}
            height={photo.height || undefined}
            alt={photo.alt ?? `Photo from ${photo.title}`}
            style={
              photo.preview
                ? {
                    backgroundImage: `url("${photo.preview}")`,
                    backgroundSize: '100% 100%',
                  }
                : undefined
            }
            onError={photo.onError}
          />
          <div className="viewer-foot">
            <p>
              {photo.title}
              {photo.dateTaken ? (
                <>
                  <br />
                  {formatPhotoDate(photo.dateTaken)}
                </>
              ) : null}
            </p>
            <button type="button" className="btn" onClick={onClose} autoFocus>
              Close
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}
