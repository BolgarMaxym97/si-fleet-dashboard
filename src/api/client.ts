import { type Position, type PositionJson, toPosition } from './types';

const BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8081/api';

/** GET /api/vehicles — latest position per vehicle. Collection wrapped under `data`. */
export async function fetchVehicles(): Promise<Position[]> {
  const res = await fetch(`${BASE}/vehicles`);
  if (!res.ok) {
    throw new Error(`GET /vehicles failed: ${res.status}`);
  }
  const body: { data: PositionJson[] } = await res.json();
  return body.data.map(toPosition);
}

// NOTE: /vehicles/{id}/positions/latest and /vehicles/{id}/track exist in the
// API but are unused by this single-screen view. Add here if a history view lands.
