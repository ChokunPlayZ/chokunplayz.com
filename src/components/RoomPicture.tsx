import { useEffect, useRef } from 'react'
import { useTheme } from './ThemeProvider'
import type { RoomName } from '@/building/rooms'
import {
  arrive,
  cameraDrawing,
  drawRoom,
  drawWithFonts,
} from '@/building/picture'

/** One room of the building as a still drawing across the top of a page. */
export function RoomPicture({ room }: { room: RoomName }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawn = useRef(false)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = ref.current!
    const stop = new AbortController()
    let camera: HTMLImageElement | undefined
    let ready = false
    const draw = () => {
      if (!drawn.current) arrive(canvas)
      drawn.current = ready = true
      const night = document.documentElement.dataset.theme === 'dark'
      drawRoom(canvas, room, night, camera)
    }
    void (
      room === 'studio' ? cameraDrawing() : Promise.resolve(undefined)
    ).then((img) => {
      camera = img
      drawWithFonts(draw, stop.signal)
    })
    const resized = new ResizeObserver(() => ready && draw())
    resized.observe(canvas)
    return () => {
      stop.abort()
      resized.disconnect()
    }
  }, [room, theme])

  return <canvas ref={ref} className="room-picture" aria-hidden="true" />
}
