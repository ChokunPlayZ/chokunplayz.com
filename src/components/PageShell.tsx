import { Link } from '@tanstack/react-router'
import { FloorBadge } from './building/FloorBadge'
import { RoomPicture } from './RoomPicture'
import { ThemeToggle } from './ThemeToggle'
import type { FloorId } from '@/building/floors'
import type { RoomName } from '@/building/rooms'

/** Every page outside the building: one of its rooms on top, then the page. */
export function PageShell({
  floor,
  room,
  title,
  intro,
  children,
}: {
  floor: FloorId
  room: RoomName
  title: string
  intro?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <main className="page">
      <RoomPicture room={room} />
      <ThemeToggle />
      <header className="page-head">
        <div className="page-width">
          <Link className="lk" to="/">
            Back to the building
          </Link>
          <div className="page-title">
            <FloorBadge floor={floor} />
            <h1>{title}</h1>
          </div>
          {intro}
        </div>
      </header>
      {children}
    </main>
  )
}
