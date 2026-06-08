# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Single-screen React fleet-tracking UI. Polls the [si-fleet-telemetry](https://github.com/BolgarMaxym97/si-fleet-telemetry) backend and renders every vehicle's latest position in a sidebar list and on a Leaflet map. Read-only client — no writes, no auth, no router.

## Commands

```bash
npm run dev        # Vite dev server + HMR (default http://localhost:5173)
npm run build      # tsc -b (type-check) then vite build
npm run preview    # serve the production build from dist/
npm run lint       # ESLint over the repo
```

No test runner is configured. `npm run build` is the type-check gate.

## Configuration

API base URL comes from `VITE_API_BASE` (see `.env`), falling back to `http://localhost:8081/api` in `src/api/client.ts`. A running si-fleet-telemetry API is required for any data to appear.

## Architecture

Data flows one direction: `client.ts` (fetch) → `useVehicles` (TanStack Query) → `App` (state) → `VehicleList` / `VehicleMap`.

- **`src/api/`** is the only place that touches the network or the wire format.
  - `types.ts` defines the boundary: `PositionJson` is the snake_case wire shape, `Position` is the camelCase app shape, `toPosition` maps wire→app. Components only ever see `Position`. New API fields get added in both shapes plus `toPosition`.
  - `client.ts` unwraps the `{ data: [...] }` envelope. Backend exposes `/vehicles/{id}/positions/latest` and `/vehicles/{id}/track` too — unused by this single-screen view; wire them here if a history view is added.
  - `useVehicles.ts` polls `['vehicles']` every 5s. Previous data is retained on refetch/error (TanStack default), so the UI keeps showing last-known positions when the API drops — `App` surfaces that as an error banner, not an empty screen.

- **Selection is lifted to `App`** (`selectedId` + `setSelectedId`). Both list and map are controlled by it and call `onSelect` — that's how clicking a list row and clicking a map pin stay in sync.

- **`VehicleMap`** uses an inner `MapController` component (rendered as a child of `MapContainer`) to reach the Leaflet map instance via `useMap`. This is the React-Leaflet pattern for imperative map control: fit-bounds to all markers when nothing is selected, fly-to on selection. Map effects must live inside such a child component, not in `VehicleMap` itself.
  - Pins are built with `L.divIcon` on purpose — Leaflet's default marker images break under Vite's bundler. Don't swap back to default markers.
  - `isValidCoord` filters out-of-range lat/lng before rendering; keep this guard since telemetry data can be partial.

## Stack

React 19 + TypeScript + Vite. TanStack Query for server state (no Redux/Zustand). React-Leaflet + OpenStreetMap tiles. No CSS framework — plain CSS in `App.css` / `index.css`.
