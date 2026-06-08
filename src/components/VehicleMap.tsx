import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Position } from '../api/types';

const WORLD_CENTER: [number, number] = [20, 0];
const WORLD_ZOOM = 2;
const FOCUS_ZOOM = 14;

function isValidCoord(v: Position): boolean {
  return (
    Number.isFinite(v.lat) &&
    Number.isFinite(v.lng) &&
    Math.abs(v.lat) <= 90 &&
    Math.abs(v.lng) <= 180
  );
}

// divIcon avoids Leaflet's broken default-marker asset paths under bundlers.
function pin(selected: boolean): L.DivIcon {
  const color = selected ? '#e11d48' : '#2563eb';
  const size = selected ? 22 : 16;
  return L.divIcon({
    className: 'vehicle-pin',
    html: `<span style="
      display:block;width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;
      background:${color};transform:rotate(-45deg);
      border:2px solid #fff;box-shadow:0 0 4px rgba(0,0,0,.4);"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

interface Props {
  vehicles: Position[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Inner controller: fits all markers initially, flies to the selected vehicle. */
function MapController({ vehicles, selectedId }: Pick<Props, 'vehicles' | 'selectedId'>) {
  const map = useMap();

  // Fit bounds to all markers on first/changed dataset (only when nothing selected).
  useEffect(() => {
    if (selectedId !== null || vehicles.length === 0) return;
    const bounds = L.latLngBounds(vehicles.map((v) => [v.lat, v.lng] as [number, number]));
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: FOCUS_ZOOM });
    }
  }, [map, vehicles, selectedId]);

  // Fly to the selected vehicle.
  useEffect(() => {
    if (selectedId === null) return;
    const v = vehicles.find((x) => x.vehicleId === selectedId);
    if (v) map.flyTo([v.lat, v.lng], FOCUS_ZOOM, { duration: 0.6 });
  }, [map, vehicles, selectedId]);

  return null;
}

export function VehicleMap({ vehicles, selectedId, onSelect }: Props) {
  const markers = useMemo(() => vehicles.filter(isValidCoord), [vehicles]);

  return (
    <MapContainer center={WORLD_CENTER} zoom={WORLD_ZOOM} className="map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapController vehicles={markers} selectedId={selectedId} />
      {markers.map((v) => (
        <Marker
          key={v.vehicleId}
          position={[v.lat, v.lng]}
          icon={pin(v.vehicleId === selectedId)}
          zIndexOffset={v.vehicleId === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect(v.vehicleId) }}
        >
          <Popup>
            <strong>{v.vehicleId}</strong>
            <br />
            {v.speed === null ? '—' : `${v.speed.toFixed(1)} km/h`}
            <br />
            {new Date(v.recordedAt).toLocaleString()}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
