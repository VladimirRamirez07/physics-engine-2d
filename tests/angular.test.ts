import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import { Vec2 } from "../src/math/vec2";
import { Box, Circle } from "../src/shapes";

describe("moment of inertia", () => {
  it("matches the formulas for a circle and a box", () => {
    expect(new Circle(2).momentOfInertia(3)).toBeCloseTo(0.5 * 3 * 4);
    // box 4x6, mass 2 -> m(w^2+h^2)/12 = 2*(16+36)/12
    expect(new Box(2, 3).momentOfInertia(2)).toBeCloseTo((2 * (16 + 36)) / 12);
  });
});

describe("angular dynamics", () => {
  it("spins when a force is applied off-center", () => {
    const body = new Body({ shape: new Box(10, 10) });
    body.applyForceAtPoint(new Vec2(0, 10), new Vec2(10, 0)); // force up, 10 to the right
    body.integrate(0.1, Vec2.zero());
    expect(body.angularVelocity).not.toBeCloseTo(0);
    expect(body.angle).not.toBeCloseTo(0);
  });

  it("does not spin for a centered force", () => {
    const body = new Body({ shape: new Box(10, 10) });
    body.applyForceAtPoint(new Vec2(5, 0), new Vec2(0, 0));
    body.integrate(0.1, Vec2.zero());
    expect(body.angularVelocity).toBeCloseTo(0);
  });

  it("includes spin in the velocity of an offset point", () => {
    const body = new Body({ shape: new Circle(5), velocity: new Vec2(1, 0) });
    body.angularVelocity = 2;
    // point 1 unit above center: v + w*perp(r), r=(0,-1)... use (0,1) above? y-down
    const v = body.velocityAtPoint(new Vec2(0, 1).add(body.position));
    // perp((0,1)) = (-1,0); times w=2 -> (-2,0); plus (1,0) -> (-1,0)
    expect(v.x).toBeCloseTo(-1);
    expect(v.y).toBeCloseTo(0);
  });

  it("keeps static bodies from rotating", () => {
    const body = new Body({ mass: 0, shape: new Box(10, 10) });
    body.applyForceAtPoint(new Vec2(0, 10), new Vec2(10, 0));
    body.integrate(0.1, Vec2.zero());
    expect(body.angularVelocity).toBe(0);
    expect(body.angle).toBe(0);
  });

  it("advances the angle from angular velocity", () => {
    const body = new Body({ shape: new Circle(5), angularVelocity: 1 });
    body.integrate(0.5, Vec2.zero());
    expect(body.angle).toBeCloseTo(0.5);
  });
});
