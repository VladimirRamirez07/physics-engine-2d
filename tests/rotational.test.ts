import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import type { Contact } from "../src/collision";
import { Vec2 } from "../src/math/vec2";
import { resolveVelocity } from "../src/resolve";
import { Box } from "../src/shapes";
import { World } from "../src/world";

describe("rotational resolution", () => {
  it("an off-center impulse produces spin", () => {
    const a = new Body({ shape: new Box(1, 1), velocity: new Vec2(2, 0) });
    const b = new Body({ mass: 0, shape: new Box(1, 1) });
    const contact: Contact = {
      normal: new Vec2(1, 0),
      penetration: 0.1,
      points: [new Vec2(0, 1)], // contact above the center
    };
    resolveVelocity(a, b, contact);
    expect(Math.abs(a.angularVelocity)).toBeGreaterThan(0);
  });

  it("a centered head-on impulse produces no spin", () => {
    const a = new Body({ shape: new Box(1, 1), velocity: new Vec2(2, 0) });
    const b = new Body({ mass: 0, shape: new Box(1, 1) });
    const contact: Contact = {
      normal: new Vec2(1, 0),
      penetration: 0.1,
      points: [new Vec2(0, 0)], // contact through the center
    };
    resolveVelocity(a, b, contact);
    expect(a.angularVelocity).toBeCloseTo(0);
  });

  it("a box resting squarely on the ground does not spin", () => {
    const world = new World({ gravity: new Vec2(0, 10), fixedDelta: 1 / 60 });
    world.add(new Body({ mass: 0, position: new Vec2(0, 10), shape: new Box(10, 1) }));
    const crate = world.add(
      new Body({ position: new Vec2(0, 0), shape: new Box(1, 1), restitution: 0 }),
    );
    for (let i = 0; i < 400; i += 1) {
      world.step();
    }
    expect(Math.abs(crate.angularVelocity)).toBeLessThan(0.05);
    expect(Math.abs(crate.angle)).toBeLessThan(0.1);
  });
});
