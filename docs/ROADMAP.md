# Roadmap

The engine is built in small, verifiable phases. Each phase ends with passing
tests and a commit; feature phases are developed on their own branch and merged
through a pull request. The engine core has no dependency on the browser or the
renderer, so it is fully unit-tested.

- [x] Phase 0 - Foundation: tooling (TypeScript, Vite, Vitest), project layout,
      2D vector math, and CI.
- [ ] Phase 1 - Bodies and the world: rigid bodies (mass, velocity, restitution,
      friction), a world with gravity, and a fixed-timestep integrator.
- [ ] Phase 2 - Shapes: circles and boxes with axis-aligned bounding boxes.
- [ ] Phase 3 - Collision detection: circle/circle, circle/box and box/box
      contact manifolds (normal and penetration depth).
- [ ] Phase 4 - Collision resolution: impulse-based resolution with restitution,
      friction and positional correction.
- [ ] Phase 5 - Constraints: distance constraints (rods/ropes) and springs.
- [ ] Phase 6 - Interactive demo: a Canvas renderer, demo scenes (stacks, ropes,
      a pyramid) and mouse dragging.
- [ ] Phase 7 - Polish: README gallery, documentation and examples.
