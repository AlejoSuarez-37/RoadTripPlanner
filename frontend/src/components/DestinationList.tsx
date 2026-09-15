import { useRef } from 'react'
import type { Place } from '../types'

interface DestinationListProps {
  places: Place[]
  onReorder: (from: number, to: number) => void
  onRemove: (id: string) => void
}

export function DestinationList({ places, onReorder, onRemove }: DestinationListProps) {
  const dragIndex = useRef<number | null>(null)

  const handleDrop = (to: number) => (e: React.DragEvent<HTMLLIElement>) => {
    e.preventDefault()
    if (dragIndex.current != null && dragIndex.current !== to) {
      onReorder(dragIndex.current, to)
    }
    dragIndex.current = null
  }

  return (
    <ul className="dest-list">
      {places.map((place, i) => (
        <li
          key={place.id}
          className="dest-row"
          draggable
          onDragStart={(e) => {
            dragIndex.current = i
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('text/plain', place.id)
          }}
          onDragOver={(e) => {
            e.preventDefault()
            e.dataTransfer.dropEffect = 'move'
          }}
          onDrop={handleDrop(i)}
          onDragEnd={() => {
            dragIndex.current = null
          }}
        >
          <span className="grip" title="Drag to reorder" aria-hidden="true">
            &#x283F;
          </span>
          <span className="dest-index">{i + 1}</span>
          <span className="dest-info">
            <strong>{place.name}</strong>
            <small>{place.address}</small>
          </span>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Remove ${place.name}`}
            onClick={() => onRemove(place.id)}
          >
            x
          </button>
        </li>
      ))}
      {places.length === 0 && (
        <li className="dest-empty">No destinations yet — search above to add your first stop.</li>
      )}
    </ul>
  )
}