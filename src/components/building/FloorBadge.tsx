import type { FloorId } from '@/building/floors'
import { floorById } from '@/building/floors'

/** The floor number and its Japanese name, as on the signs outside. */
export function FloorBadge({ floor }: { floor: FloorId }) {
  const { no, ja } = floorById(floor)
  return (
    <div className="where">
      <b>{no}</b>
      <i lang="ja">{ja}</i>
    </div>
  )
}
