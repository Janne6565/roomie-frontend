# Roomie frontend

Local-first apartment planner: draw a single-floor plan, furnish it with parametric or real IKEA
furniture, and walk through it in 3D. Plans live in IndexedDB on the device; signing in syncs the
apartments you choose through [roomie-backend](https://github.com/Janne6565/roomie-backend).

## Modes

- **Layout**: walls, rooms, doors, windows and openings with snapping; curved walls via the middle
  handle; trace walls by clicking lines on an imported PNG/JPG; **Area mode** solves wall lengths
  from a rough sketch plus the total m² (locked lengths stay exact).
- **Furnish**: generic items that rebuild from their size (a wider sofa gains seats, a taller shelf
  more boards), IKEA search and 3D model import through the backend proxy, floors per room,
  wall snapping, overlap warnings and 60 cm clearance zones.
- **Walk 3D**: first person with WASD/arrows, drag/scroll/pointer-lock to look, collisions with
  walls and furniture; dollhouse orbit view; daylight slider; mini-map.

## Stack

React 19, Vite, TypeScript, Bun, TanStack Router + Query, Redux Toolkit, Tailwind 4, Radix,
Dexie, three.js via @react-three/fiber + drei, Orval-generated API client, Biome, Vitest.

## Develop

```sh
bun install
bun run dev          # proxies /api to the backend on :8090
bun run test
bun run typecheck && bun run lint
bun run gen:api      # regenerate src/api/generated from a running backend
```

The Draco decoder for IKEA models is served from `public/draco/`.
