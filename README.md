# SI Fleet Dashboard

Single-screen fleet tracking UI. Shows the latest position of every vehicle in a
list and on a live map, polling the [si-fleet-telemetry](https://github.com/BolgarMaxym97/si-fleet-telemetry) backend.

Built with React 19, TypeScript, Vite, TanStack Query, and React-Leaflet.

## Features

- **Vehicle list** — every vehicle with its current speed and last-seen time.
- **Live map** — OpenStreetMap tiles with one pin per vehicle (Leaflet `divIcon`).
- **Linked selection** — click a list row or a map pin to select; the map flies to
  the vehicle and the list scrolls it into view.
- **Auto-refresh** — positions are polled every 5s; previous data is kept on
  refetch and on error (a banner warns when the API is unreachable).

## Requirements

- Node.js 20+
- A running si-fleet-telemetry API (defaults to `http://localhost:8081/api`).

## Getting started

```bash
npm install
npm run dev      # start Vite dev server with HMR
```

Open the URL Vite prints (default `http://localhost:5173`).

### Scripts

| Command           | Purpose                            |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Dev server with hot reload         |
| `npm run build`   | Type-check (`tsc -b`) + prod build |
| `npm run preview` | Serve the production build         |
| `npm run lint`    | ESLint                             |

## Configuration

The API base URL is read from `VITE_API_BASE` (see `.env`):

```bash
VITE_API_BASE=http://localhost:8081/api
```

If unset, it falls back to `http://localhost:8081/api`.

## API

The dashboard consumes one endpoint:

- `GET /api/vehicles` — latest position per vehicle, collection wrapped under
  `data`. Each item: `vehicle_id`, `lat`, `lng`, `speed`, `recorded_at` (ISO8601).

The backend also exposes `GET /api/vehicles/{id}/positions/latest` and
`GET /api/vehicles/{id}/track`; these are unused by this single-screen view and
can be wired up if a per-vehicle history view is added.

## Project structure

```
src/
├── api/
│   ├── client.ts        # fetch wrapper for /vehicles
│   ├── types.ts         # wire (snake_case) ↔ app (camelCase) shapes
│   └── useVehicles.ts   # TanStack Query hook, 5s polling
├── components/
│   ├── VehicleList.tsx  # sidebar list + selection sync
│   └── VehicleMap.tsx   # Leaflet map, pins, fit/fly controller
└── App.tsx              # layout, shared selection state
```
