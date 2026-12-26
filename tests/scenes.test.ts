import { describe, expect, it } from "vitest";

import { createPyramid, createRope, createStack, scenes } from "../src/scenes";

describe("scenes", () => {
  it("builds a stack with a static ground and dynamic boxes", () => {
    const world = createStack(800, 600);
    const statics = world.bodies.filter((b) => b.isStatic);
    const dynamics = world.bodies.filter((b) => !b.isStatic);
    expect(statics).toHaveLength(1);
    expect(dynamics.length).toBeGreaterThan(3);
  });

  it("builds a pyramid whose rows shrink toward the top", () => {
    const world = createPyramid(800, 600);
    // 5 + 4 + 3 + 2 + 1 = 15 dynamic boxes plus one ground
    const dynamics = world.bodies.filter((b) => !b.isStatic);
    expect(dynamics).toHaveLength(15);
  });

  it("builds a rope with one constraint per segment", () => {
    const world = createRope(800, 600);
    expect(world.constraints.length).toBe(10);
    expect(world.bodies.some((b) => b.isStatic)).toBe(true);
  });

  it("exposes the scenes by name", () => {
    expect(Object.keys(scenes)).toEqual(["Stack", "Pyramid", "Rope"]);
  });

  it("simulates a scene without errors", () => {
    const world = createStack(800, 600);
    for (let i = 0; i < 120; i += 1) {
      world.step();
    }
    // bodies stay within a sane range (no explosion / NaN)
    for (const body of world.bodies) {
      expect(Number.isFinite(body.position.x)).toBe(true);
      expect(Number.isFinite(body.position.y)).toBe(true);
      expect(body.position.y).toBeLessThan(2000);
    }
  });
});
