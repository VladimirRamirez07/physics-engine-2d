# physics-engine-2d

A 2D rigid-body physics engine built from scratch in TypeScript, with rotation,
oriented collision detection, a warm-started impulse solver, constraints and an
interactive Canvas demo. No physics libraries: the vector math, integration,
collision and solver are all hand-written and fully unit-tested.

![Boxes tumbling as a ball knocks down a wall](docs/demo.gif)

The engine core has no dependency on the browser or the renderer, so the physics
runs and is tested entirely in Node, while a small Canvas demo shows it in action.

## Features

- Rigid bodies with linear and angular dynamics: mass, velocity, restitution and
  friction, plus a correct moment of inertia per shape so bodies spin and topple.
- Circles and oriented boxes, with an axis-aligned bounding box broad phase.
- Narrow-phase collision via the Separating Axis Theorem, producing contact
  manifolds with one or two contact points, a normal and a penetration depth.
- A warm-started sequential-impulse solver: it reuses each contact's accumulated
  normal and friction impulse between frames, so stacks rest stably instead of
  drifting or toppling, while a real hit still knocks them over.
- Coulomb friction and Baumgarte positional correction to stop sinking.
- Constraints: distance constraints (rigid rods and ropes) and damped springs.
- A fixed-timestep integrator with sub-stepping, so the simulation is stable and
  deterministic regardless of frame rate.
- An interactive demo: drag any body from the exact point you click, so grabbing
  a corner applies torque and the object tips over naturally.

## Gallery

| Resting stack | Resting pyramid |
| --- | --- |
| ![A wall of boxes at rest](docs/stack.png) | ![A pyramid of boxes at rest](docs/pyramid.png) |

| Grab by a corner | Rope of linked segments |
| --- | --- |
| ![A box lifted and tipped by its corner](docs/grab.png) | ![A rope swinging from a fixed anchor](docs/rope.png) |

## Getting started

Requires Node.js 20 or newer.

    npm install
    npm run dev      # start the demo at http://localhost:5173

In the demo, click and drag any body to move it. Grabbing near a corner or edge
makes it rotate and tip, just like a real object. Use the toolbar buttons to
switch between the Stack, Pyramid and Rope scenes.

Development tasks:

    npm test         # run the test suite
    npm run typecheck
    npm run build

## How it works

Each fixed step runs in the same order every time:

1. Apply constraint and spring forces, then integrate velocities and positions
   with semi-implicit Euler (linear and angular), with optional damping.
2. Find collisions: an AABB broad phase narrows the pairs, then SAT builds a
   contact manifold for each colliding pair.
3. Resolve velocities with the warm-started impulse solver. Each contact point
   accumulates a normal impulse (clamped to stay non-negative) and a friction
   impulse (clamped to the Coulomb cone). Reusing those impulses across frames is
   what lets tall stacks settle instead of jittering apart.
4. Correct remaining penetration positionally, then solve the rigid constraints.

The real-time loop advances the simulation with an accumulator and a fixed delta,
so physics never depends on how fast the browser renders.

## Project structure

    src/
      math/vec2.ts     immutable 2D vector math
      body.ts          rigid body: linear and angular state, forces at a point
      shapes.ts        circle and box, AABB, moment of inertia
      collision.ts     broad phase and SAT narrow phase (contact manifolds)
      solver.ts        warm-started sequential-impulse contact solver
      resolve.ts       single-shot impulse resolution and positional correction
      constraints.ts   distance, spring and mouse-drag constraints
      world.ts         fixed-step world: integrate, collide, resolve, constrain
      renderer.ts      Canvas renderer (reads the world, draws rotated bodies)
      scenes.ts        demo scenes (Stack, Pyramid, Rope)
      main.ts          demo loop, scene switching and grab-to-drag
    tests/             unit tests for every engine module

## Roadmap

See `docs/ROADMAP.md` for the phase-by-phase build history.

## License

MIT. See `LICENSE`.
