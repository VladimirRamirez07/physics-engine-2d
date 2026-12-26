/**
 * Demo scenes: each builds a World populated with bodies (and constraints) in
 * canvas pixel coordinates, with gravity pointing down. They are pure factory
 * functions so they can be unit-tested without a browser. Light linear damping
 * and zero restitution on stacked boxes keep resting piles calm.
 */
import { Body } from "./body";
import { DistanceConstraint } from "./constraints";
import { Vec2 } from "./math/vec2";
import { Box, Circle } from "./shapes";
import { World } from "./world";

const GRAVITY = new Vec2(0, 900);

function createWorld(): World {
  return new World({
    gravity: GRAVITY,
    fixedDelta: 1 / 120,
    maxSubSteps: 8,
    velocityIterations: 20,
    linearDamping: 0.04,
    angularDamping: 0.08,
  });
}

function addGround(world: World, width: number, height: number): void {
  world.add(
    new Body({
      mass: 0,
      position: new Vec2(width / 2, height - 20),
      shape: new Box(width / 2, 20),
      friction: 0.8,
    }),
  );
}

/** A tower of boxes with a few balls dropped on top. */
export function createStack(width: number, height: number): World {
  const world = createWorld();
  addGround(world, width, height);
  const half = 30;
  const full = half * 2 + 1;
  const cols = 3;
  const rows = 4;
  const groundTop = height - 40;
  const startX = width / 2 - ((cols - 1) * full) / 2;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      world.add(
        new Body({
          position: new Vec2(startX + col * full, groundTop - half - row * full),
          shape: new Box(half, half),
          restitution: 0,
          friction: 0.9,
        }),
      );
    }
  }
  for (let i = 0; i < 2; i += 1) {
    world.add(
      new Body({
        position: new Vec2(width / 2 + 200 + i * 48, groundTop - 22),
        shape: new Circle(22),
        restitution: 0.3,
        friction: 0.5,
      }),
    );
  }
  return world;
}

export function createPyramid(width: number, height: number): World {
  const world = new World({
    gravity: GRAVITY,
    fixedDelta: 1 / 120,
    maxSubSteps: 8,
    velocityIterations: 32,
    linearDamping: 0.05,
    angularDamping: 0.1,
  });
  addGround(world, width, height);
  const half = 30;
  const full = half * 2 + 1;
  const base = 5;
  const groundTop = height - 40;
  // Rows shrink by two each level so every upper box rests squarely on the
  // center of a lower box (aligned columns) instead of straddling a seam.
  for (let row = 0; row * 2 < base; row += 1) {
    const count = base - row * 2;
    const rowY = groundTop - half - row * full;
    const rowStart = width / 2 - ((count - 1) * full) / 2;
    for (let i = 0; i < count; i += 1) {
      world.add(
        new Body({
          position: new Vec2(rowStart + i * full, rowY),
          shape: new Box(half, half),
          restitution: 0,
          friction: 0.9,
        }),
      );
    }
  }
  return world;
}

export function createRope(width: number, height: number): World {
  const world = createWorld();
  addGround(world, width, height);
  const segments = 10;
  const spacing = 28;
  const anchor = world.add(
    new Body({ mass: 0, position: new Vec2(width / 2 - 120, 80), shape: new Circle(6) }),
  );
  let previous = anchor;
  for (let i = 1; i <= segments; i += 1) {
    const isBob = i === segments;
    const node = world.add(
      new Body({
        position: new Vec2(width / 2 - 120 + i * spacing, 80),
        shape: isBob ? new Box(22, 22) : new Circle(8),
        mass: isBob ? 8 : 1,
        restitution: 0.1,
        friction: 0.5,
      }),
    );
    world.addConstraint(new DistanceConstraint(previous, node, spacing));
    previous = node;
  }
  for (let i = 0; i < 3; i += 1) {
    world.add(
      new Body({
        position: new Vec2(width / 2 + 160 + i * 44, height - 120),
        shape: new Circle(18),
        restitution: 0.4,
        friction: 0.4,
      }),
    );
  }
  return world;
}

export type SceneFactory = (width: number, height: number) => World;

export const scenes: Record<string, SceneFactory> = {
  Stack: createStack,
  Pyramid: createPyramid,
  Rope: createRope,
};
