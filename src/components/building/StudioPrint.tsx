import { useState } from 'react'
import { PhotoViewer } from '../PhotoViewer'
import { fadeIn } from '@/lib/fadeIn'

const RAMEN = {
  src: '/building/ramen.webp',
  width: 1200,
  height: 900,
  title: 'Tonkotsu ramen in Fukuoka. My favorite food.',
  alt: 'A bowl of tonkotsu ramen on a wooden counter',
}

/** A print hanging in the studio, whole and in its own colours. */
export function StudioPrint() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="print"
        aria-label="Tonkotsu ramen in Fukuoka, open larger"
        onClick={() => setOpen(true)}
      >
        <img
          ref={fadeIn}
          src={RAMEN.src}
          width={RAMEN.width}
          height={RAMEN.height}
          alt={RAMEN.alt}
          loading="lazy"
          decoding="async"
        />
      </button>
      <PhotoViewer photo={open ? RAMEN : null} onClose={() => setOpen(false)} />
    </>
  )
}
