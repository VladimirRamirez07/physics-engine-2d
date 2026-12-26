import { describe, expect, it } from "vitest";
import { Body } from "../src/body";
import { MouseConstraint } from "../src/constraints";
import { Vec2 } from "../src/math/vec2";
import { Box } from "../src/shapes";
import { World } from "../src/world";

describe("MouseConstraint", () => {
  it("applies torque when the grab point is off-center", () => {
    const world = new World({ gravity: new Vec2(0, 0), fixedDelta: 1 / 60 });
    const box = world.add(new Body({ position: new Vec2(0, 0), shape: new Box(20, 20) }));
    // Grab the top-right corner and pull it up-left: should rotate the body.
    const corner = new Vec2(20, -20);
    const drag = new MouseConstraint(box, corner, new Vec2(-40, -120));
    world.addConstraint(drag);
    for (let i = 0; i < 30; i += 1) {
      world.step();
    }
    expect(Math.abs(box.angle)).toBeGreaterThan(0.05);
  });

  it("tracks the grabbed point through the body's rotation", () => {
    const box = new Body({ position: new Vec2(0, 0), shape: new Box(10, 10) });
    box.angle = Math.PI / 2;
    const drag = new MouseConstraint(box, new Vec2(10, 0), new Vec2(0, 0));
    const anchor = drag.worldAnchor();
    expect(anchor.x).toBeCloseTo(0);
    expect(anchor.y).toBeCloseTo(10);
  });
});
