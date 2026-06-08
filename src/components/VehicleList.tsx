import { useEffect, useRef } from 'react';
import type { Position } from '../api/types';

interface Props {
  vehicles: Position[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function formatSpeed(speed: number | null): string {
  return speed === null ? '—' : `${speed.toFixed(1)} km/h`;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

export function VehicleList({ vehicles, selectedId, onSelect }: Props) {
  const selectedRef = useRef<HTMLLIElement | null>(null);

  // Scroll the selected row into view when selection changes (e.g. from the map).
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  return (
    <aside className="vehicle-list">
      <header className="vehicle-list__header">
        Vehicles <span className="vehicle-list__count">{vehicles.length}</span>
      </header>

      {vehicles.length === 0 ? (
        <p className="vehicle-list__empty">No vehicles</p>
      ) : (
        <ul className="vehicle-list__items">
          {vehicles.map((v) => {
            const selected = v.vehicleId === selectedId;
            return (
              <li
                key={v.vehicleId}
                ref={selected ? selectedRef : undefined}
                className={`vehicle-row${selected ? ' vehicle-row--selected' : ''}`}
                onClick={() => onSelect(v.vehicleId)}
              >
                <span className="vehicle-row__id">{v.vehicleId}</span>
                <span className="vehicle-row__meta">{formatSpeed(v.speed)}</span>
                <span className="vehicle-row__time">{formatTime(v.recordedAt)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
