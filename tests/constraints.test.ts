import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import { DistanceConstraint, SpringConstraint } from "../src/constraints";
import { Vec2 } from "../src/math/vec2";
import { World } from "../src/world";

describe("DistanceConstraint", () => {
  it("pulls two equal bodies to the rest length symmetrically", () => {
    const a = new Body({ position: new Vec2(0, 0) });
    const b = new Body({ position: new Vec2(4, 0) });
    new DistanceConstraint(a, b, 2).solve();
    expect(a.position.x).toBeCloseTo(1);
    expect(b.position.x).toBeCloseTo(3);
    expect(b.position.distanceTo(a.position)).toBeCloseTo(2);
  });

  it("keeps a static anchor fixed and moves only the other body", () => {
    const anchor = new Body({ mass: 0, position: new Vec2(0, 0) });
    const bob = new Body({ position: new Vec2(4, 0) });
    new DistanceConstraint(anchor, bob, 2).solve();
    expect(anchor.position).toEqual(new Vec2(0, 0));
    expect(bob.position.x).toBeCloseTo(2);
  });

  it("cancels relative velocity along the rod", () => {
    const a = new Body({ position: new Vec2(0, 0) });
    const b = new Body({ position: new Vec2(2, 0), velocity: new Vec2(1, 0) });
    new DistanceConstraint(a, b, 2).solve();
    expect(a.velocity.x).toBeCloseTo(0.5);
    expect(b.velocity.x).toBeCloseTo(0.5);
  });

  it("defaults the length to the current distance", () => {
    const a = new Body({ position: new Vec2(0, 0) });
    const b = new Body({ position: new Vec2(0, 5) });
    expect(new DistanceConstraint(a, b).length).toBeCloseTo(5);
  });
});

describe("SpringConstraint", () => {
  it("applies an attractive force when stretched", () => {
    const anchor = new Body({ mass: 0, position: new Vec2(0, 0) });
    const bob = new Body({ position: new Vec2(0, 5) });
    new SpringConstraint(anchor, bob, 2, 10).applyForces();
    // stretched by 3, stiffness 10 -> force of 30 toward the anchor (-y)
    expect(bob.force.y).toBeCloseTo(-30);
  });
});

describe("World constraints", () => {
  it("hangs a body from a static anchor at the rod length", () => {
    const world = new World({ gravity: new Vec2(0, 10), fixedDelta: 1 / 60 });
    const anchor = world.add(new Body({ mass: 0, position: new Vec2(0, 0) }));
    const bob = world.add(new Body({ position: new Vec2(0, 0.1) }));
    world.addConstraint(new DistanceConstraint(anchor, bob, 3));
    for (let i = 0; i < 800; i += 1) {
      world.step();
    }
    expect(bob.position.y).toBeCloseTo(3);
    expect(Math.abs(bob.velocity.y)).toBeLessThan(0.01);
  });

  it("settles a damped spring near its stretched equilibrium", () => {
    const world = new World({ gravity: new Vec2(0, 10), fixedDelta: 1 / 60 });
    const anchor = world.add(new Body({ mass: 0, position: new Vec2(0, 0) }));
    const bob = world.add(new Body({ position: new Vec2(0, 1) }));
    world.addConstraint(new SpringConstraint(anchor, bob, 2, 200, 10));
    for (let i = 0; i < 1500; i += 1) {
      world.step();
    }
    // equilibrium = rest length + mg/k = 2 + 10/200 = 2.05
    expect(bob.position.y).toBeCloseTo(2.05, 1);
    expect(Math.abs(bob.velocity.y)).toBeLessThan(0.01);
  });
});
