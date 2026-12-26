# Roadmap

The engine is built in small, verifiable phases. Each phase ends with passing
tests and a commit; feature phases are developed on their own branch and merged
through a pull request. The engine core has no dependency on the browser or the
renderer, so it is fully unit-tested.

- [x] Phase 0 - Foundation: tooling (TypeScript, Vite, Vitest), project layout,
      2D vector math, and CI.
- [x] Phase 1 - Bodies and the world: rigid bodies (mass, velocity, restitution,
      friction), a world with gravity, and a fixed-timestep integrator.
- [x] Phase 2 - Shapes: circles and boxes with axis-aligned bounding boxes.
- [x] Phase 3 - Collision detection: circle/circle, circle/box and box/box
      contact manifolds (normal and penetration depth).
- [x] Phase 4 - Collision resolution: impulse-based resolution with restitution,
      friction and positional correction.
- [x] Phase 5 - Constraints: distance constraints (rods/ropes) and springs.
- [x] Phase 6 - Interactive demo: a Canvas renderer, demo scenes (stacks, ropes,
      a pyramid) and mouse dragging.
- [x] Phase 7 - Angular dynamics: moment of inertia, torque, and rotational
      integration so bodies spin.
- [x] Phase 8 - Oriented collision: the Separating Axis Theorem for rotated
      boxes, with multi-point contact manifolds.
- [x] Phase 9 - Rotational resolution: a warm-started sequential-impulse solver
      with Coulomb friction, so stacks rest stably and topple naturally.
- [x] Phase 10 - Rotated rendering and grab-by-point dragging: the demo draws
      bodies at their real orientation and drags from the exact grabbed point, so
      pulling a corner tips the object.
- [x] Phase 11 - Polish: README gallery, demo GIF and documentation.
