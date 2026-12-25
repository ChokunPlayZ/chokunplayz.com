import { useState } from 'react'
import { PhotoViewer } from '../PhotoViewer'
import { fadeIn } from '@/lib/fadeIn'

const PRINTS = {
  ramen: {
    src: '/building/ramen.webp',
    width: 1200,
    height: 900,
    title: 'Tonkotsu ramen in Fukuoka. My favorite food.',
    alt: 'A bowl of tonkotsu ramen on a wooden counter',
    label: 'Tonkotsu ramen in Fukuoka',
  },
  /* these hang on Itsuki's day */
  glasses: {
    src: '/waifu/itsuki-glasses.webp',
    width: 736,
    height: 1104,
    title: 'Itsuki Nakano, study glasses on.',
    alt: 'Itsuki Nakano in round glasses, making a peace sign',
    label: 'Itsuki in glasses',
  },
  bun: {
    src: '/waifu/itsuki-bun.webp',
    width: 519,
    height: 895,
    title: 'Itsuki Nakano and a meat bun.',
    alt: 'Itsuki Nakano in a winter coat, eating a meat bun',
    label: 'Itsuki eating a meat bun',
  },
  pixel: {
    src: '/waifu/itsuki-pixel.webp',
    width: 736,
    height: 736,
    title: 'Itsuki Nakano, in pixels.',
    alt: 'Pixel art of Itsuki Nakano with her hands on her cheeks',
    label: 'Itsuki in pixel art',
  },
}

/** A print hanging in a room, whole and in its own colours. */
export function HangingPrint({ print }: { print: keyof typeof PRINTS }) {
  const picture = PRINTS[print]
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className={`print ${print}`}
        aria-label={`${picture.label}, open larger`}
        onClick={() => setOpen(true)}
      >
        <img
          ref={fadeIn}
          src={picture.src}
          width={picture.width}
          height={picture.height}
          alt={picture.alt}
          loading="lazy"
          decoding="async"
        />
      </button>
      <PhotoViewer
        photo={open ? picture : null}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
