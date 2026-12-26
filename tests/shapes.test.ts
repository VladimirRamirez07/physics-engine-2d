import { describe, expect, it } from "vitest";

import { Vec2 } from "../src/math/vec2";
import { AABB, Box, Circle } from "../src/shapes";

describe("AABB", () => {
  it("detects overlap and separation", () => {
    const a = new AABB(new Vec2(0, 0), new Vec2(2, 2));
    const b = new AABB(new Vec2(1, 1), new Vec2(3, 3));
    const c = new AABB(new Vec2(5, 5), new Vec2(6, 6));
    expect(a.overlaps(b)).toBe(true);
    expect(a.overlaps(c)).toBe(false);
  });

  it("treats touching edges as overlap", () => {
    const a = new AABB(new Vec2(0, 0), new Vec2(1, 1));
    const b = new AABB(new Vec2(1, 0), new Vec2(2, 1));
    expect(a.overlaps(b)).toBe(true);
  });

  it("tests point containment", () => {
    const box = new AABB(new Vec2(0, 0), new Vec2(2, 2));
    expect(box.contains(new Vec2(1, 1))).toBe(true);
    expect(box.contains(new Vec2(3, 1))).toBe(false);
  });
});

describe("Circle", () => {
  it("builds its AABB", () => {
    const aabb = new Circle(2).aabb(new Vec2(5, 5));
    expect(aabb.min).toEqual(new Vec2(3, 3));
    expect(aabb.max).toEqual(new Vec2(7, 7));
  });

  it("rejects a non-positive radius", () => {
    expect(() => new Circle(0)).toThrow();
  });
});

describe("Box", () => {
  it("builds its AABB", () => {
    const aabb = new Box(1, 2).aabb(new Vec2(0, 0));
    expect(aabb.min).toEqual(new Vec2(-1, -2));
    expect(aabb.max).toEqual(new Vec2(1, 2));
  });

  it("builds from full size", () => {
    const box = Box.fromSize(4, 6);
    expect(box.halfWidth).toBe(2);
    expect(box.halfHeight).toBe(3);
  });

  it("rejects non-positive extents", () => {
    expect(() => new Box(0, 1)).toThrow();
  });
});
