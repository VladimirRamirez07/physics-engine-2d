import { describe, expect, it } from "vitest";

import { Vec2 } from "../src/math/vec2";

describe("Vec2", () => {
  it("adds and subtracts", () => {
    const a = new Vec2(1, 2);
    const b = new Vec2(3, 4);
    expect(a.add(b)).toEqual(new Vec2(4, 6));
    expect(b.sub(a)).toEqual(new Vec2(2, 2));
  });

  it("scales and negates", () => {
    expect(new Vec2(2, -3).scale(2)).toEqual(new Vec2(4, -6));
    expect(new Vec2(2, -3).negate()).toEqual(new Vec2(-2, 3));
  });

  it("computes dot and cross products", () => {
    expect(new Vec2(1, 2).dot(new Vec2(3, 4))).toBe(11);
    expect(new Vec2(1, 0).cross(new Vec2(0, 1))).toBe(1);
  });

  it("computes length", () => {
    expect(new Vec2(3, 4).length()).toBe(5);
    expect(new Vec2(3, 4).lengthSq()).toBe(25);
  });

  it("normalizes, with a safe zero case", () => {
    expect(new Vec2(0, 5).normalize()).toEqual(new Vec2(0, 1));
    expect(Vec2.zero().normalize()).toEqual(Vec2.zero());
  });

  it("gives a perpendicular and a distance", () => {
    expect(new Vec2(2, 3).perp()).toEqual(new Vec2(-3, 2));
    expect(new Vec2(0, 0).distanceTo(new Vec2(3, 4))).toBe(5);
  });

  it("is immutable", () => {
    const a = new Vec2(1, 1);
    a.add(new Vec2(2, 2));
    expect(a).toEqual(new Vec2(1, 1));
  });

  it("rotates by an angle", () => {
    const r = new Vec2(1, 0).rotate(Math.PI / 2);
    expect(r.x).toBeCloseTo(0);
    expect(r.y).toBeCloseTo(1);
    const back = new Vec2(0, 1).rotate(-Math.PI / 2);
    expect(back.x).toBeCloseTo(1);
    expect(back.y).toBeCloseTo(0);
  });

});
