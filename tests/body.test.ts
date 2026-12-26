import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import { Vec2 } from "../src/math/vec2";

describe("Body", () => {
  it("is static with mass 0 or Infinity", () => {
    expect(new Body({ mass: 0 }).isStatic).toBe(true);
    expect(new Body({ mass: Infinity }).isStatic).toBe(true);
    expect(new Body({ mass: 2 }).isStatic).toBe(false);
  });

  it("falls under gravity (semi-implicit Euler)", () => {
    const body = new Body({ mass: 1 });
    body.integrate(0.5, new Vec2(0, 10));
    expect(body.velocity).toEqual(new Vec2(0, 5));
    expect(body.position).toEqual(new Vec2(0, 2.5));
  });

  it("responds to applied force scaled by inverse mass", () => {
    const body = new Body({ mass: 2 });
    body.applyForce(new Vec2(10, 0));
    body.integrate(1, Vec2.zero());
    expect(body.velocity).toEqual(new Vec2(5, 0));
    expect(body.position).toEqual(new Vec2(5, 0));
  });

  it("clears accumulated force after integrating", () => {
    const body = new Body({ mass: 1 });
    body.applyForce(new Vec2(3, 3));
    body.integrate(1, Vec2.zero());
    expect(body.force).toEqual(Vec2.zero());
  });

  it("does not move when static", () => {
    const body = new Body({ mass: 0, position: new Vec2(1, 1) });
    body.integrate(1, new Vec2(0, 10));
    expect(body.position).toEqual(new Vec2(1, 1));
    expect(body.velocity).toEqual(Vec2.zero());
  });
});
