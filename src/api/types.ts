/** Mirrors si-fleet-telemetry `PositionResource` JSON (snake_case on the wire). */
export interface PositionJson {
  vehicle_id: string;
  lat: number;
  lng: number;
  speed: number | null;
  recorded_at: string; // ISO8601
}

/** App-side camelCase shape. */
export interface Position {
  vehicleId: string;
  lat: number;
  lng: number;
  speed: number | null;
  recordedAt: string;
}

export function toPosition(j: PositionJson): Position {
  return {
    vehicleId: j.vehicle_id,
    lat: j.lat,
    lng: j.lng,
    speed: j.speed,
    recordedAt: j.recorded_at,
  };
}
