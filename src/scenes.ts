/**
 * Demo scenes: each builds a World populated with bodies (and constraints) in
 * canvas pixel coordinates, with gravity pointing down. These are pure factory
 * functions so they can be unit-tested without a browser.
 */
import { Body } from "./body";
import { DistanceConstraint } from "./constraints";
import { Vec2 } from "./math/vec2";
import { Box, Circle } from "./shapes";
import { World } from "./world";

const GRAVITY = new Vec2(0, 900);

function createWorld(): World {
  return new World({ gravity: GRAVITY, fixedDelta: 1 / 60, velocityIterations: 10 });
}

function addGround(world: World, width: number, height: number): void {
  world.add(
    new Body({
      mass: 0,
      position: new Vec2(width / 2, height - 20),
      shape: new Box(width / 2, 20),
      friction: 0.6,
    }),
  );
}

/** A tower of boxes stacked at the center. */
export function createStack(width: number, height: number): World {
  const world = createWorld();
  addGround(world, width, height);
  const half = 26;
  for (let i = 0; i < 7; i += 1) {
    world.add(
      new Body({
        position: new Vec2(width / 2, height - 60 - i * (half * 2 + 2)),
        shape: new Box(half, half),
        restitution: 0.1,
        friction: 0.5,
      }),
    );
  }
  return world;
}

/** A pyramid of boxes. */
export function createPyramid(width: number, height: number): World {
  const world = createWorld();
  addGround(world, width, height);
  const half = 24;
  const rows = 6;
  const spacing = half * 2 + 2;
  for (let row = 0; row < rows; row += 1) {
    const count = rows - row;
    const rowY = height - 60 - row * spacing;
    const rowStart = width / 2 - ((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i += 1) {
      world.add(
        new Body({
          position: new Vec2(rowStart + i * spacing, rowY),
          shape: new Box(half, half),
          restitution: 0.05,
          friction: 0.6,
        }),
      );
    }
  }
  return world;
}

/** A rope of circles hanging from a fixed anchor, with a heavy bob at the end. */
export function createRope(width: number, height: number): World {
  const world = createWorld();
  addGround(world, width, height);
  const segments = 12;
  const spacing = 26;
  const anchor = world.add(
    new Body({ mass: 0, position: new Vec2(width / 2, 70), shape: new Circle(6) }),
  );
  let previous = anchor;
  for (let i = 1; i <= segments; i += 1) {
    const isBob = i === segments;
    const node = world.add(
      new Body({
        position: new Vec2(width / 2 + i * spacing, 70),
        shape: new Circle(isBob ? 20 : 8),
        mass: isBob ? 6 : 1,
      }),
    );
    world.addConstraint(new DistanceConstraint(previous, node, spacing));
    previous = node;
  }
  return world;
}

export type SceneFactory = (width: number, height: number) => World;

export const scenes: Record<string, SceneFactory> = {
  Stack: createStack,
  Pyramid: createPyramid,
  Rope: createRope,
};
