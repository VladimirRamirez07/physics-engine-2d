import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import { Vec2 } from "../src/math/vec2";
import { Box, Circle } from "../src/shapes";
import { World } from "../src/world";

describe("World", () => {
  it("integrates all bodies on step", () => {
    const world = new World({ gravity: new Vec2(0, 10), fixedDelta: 0.5 });
    const a = world.add(new Body({ mass: 1 }));
    const b = world.add(new Body({ mass: 1 }));
    world.step();
    expect(a.velocity).toEqual(new Vec2(0, 5));
    expect(b.velocity).toEqual(new Vec2(0, 5));
  });

  it("runs the right number of fixed steps for a frame", () => {
    const world = new World({ fixedDelta: 1 / 60 });
    expect(world.update(3 / 60)).toBe(3);
  });

  it("carries the leftover time in the accumulator", () => {
    const world = new World({ fixedDelta: 1 / 60 });
    expect(world.update(1 / 120)).toBe(0); // not enough for a step yet
    expect(world.update(1 / 120)).toBe(1); // now a full step accumulated
  });

  it("clamps the number of sub-steps to avoid a spiral of death", () => {
    const world = new World({ fixedDelta: 1 / 60, maxSubSteps: 5 });
    expect(world.update(100)).toBe(5);
  });

  it("keeps static bodies in place", () => {
    const world = new World({ gravity: new Vec2(0, 10), fixedDelta: 0.5 });
    const ground = world.add(new Body({ mass: 0, position: new Vec2(0, 100) }));
    world.step();
    expect(ground.position).toEqual(new Vec2(0, 100));
  });
});

describe("World resolution", () => {
  it("lets a falling body come to rest on static ground without sinking", () => {
    const world = new World({ gravity: new Vec2(0, 10), fixedDelta: 1 / 60 });
    world.add(new Body({ mass: 0, position: new Vec2(0, 10), shape: new Box(10, 1) }));
    const ball = world.add(
      new Body({ position: new Vec2(0, 0), shape: new Circle(1), restitution: 0.2 }),
    );
    for (let i = 0; i < 600; i += 1) {
      world.step();
    }
    // ground top is y=9; ball radius 1 -> rests near y=8, above the box
    expect(ball.position.y).toBeCloseTo(8, 1);
    expect(Math.abs(ball.velocity.y)).toBeLessThan(0.1);
  });
});
