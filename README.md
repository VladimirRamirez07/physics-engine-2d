# physics-engine-2d

A 2D rigid-body physics engine built from scratch in TypeScript, with collisions,
constraints and an interactive canvas demo. Built with a clean software
development lifecycle: tested increments, continuous integration and a documented
roadmap.

The engine core is independent of rendering, so the physics (vectors, bodies,
integration, collisions, constraints) is fully unit-tested without a browser,
while a Canvas demo shows it in action.

## Status

Phase 0 - Foundation. Tooling (TypeScript, Vite, Vitest), project structure, the
2D vector math and CI are in place.

## Requirements

- Node.js 20 or newer

## Getting started

    npm install
    npm run dev      # start the demo (http://localhost:5173)

Development tasks:

    npm test         # run the test suite
    npm run typecheck
    npm run build

## Roadmap

See `docs/ROADMAP.md`.

## License

MIT. See `LICENSE`.
