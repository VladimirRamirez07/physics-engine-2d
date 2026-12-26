import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import { collide } from "../src/collision";
import { Vec2 } from "../src/math/vec2";
import { Box, Circle } from "../src/shapes";

function box(position: Vec2, angle: number, half = 1): Body {
  return new Body({ position, angle, shape: new Box(half, half) });
}

describe("contact points", () => {
  it("circle/circle contact has one point near the surface", () => {
    const contact = collide(
      new Body({ position: new Vec2(0, 0), shape: new Circle(1) }),
      new Body({ position: new Vec2(1, 0), shape: new Circle(1) }),
    )!;
    expect(contact.points).toHaveLength(1);
    expect(contact.points[0].x).toBeGreaterThan(0);
    expect(contact.points[0].x).toBeLessThan(1);
  });

  it("axis-aligned box/box keeps the min-overlap axis and reports points", () => {
    const contact = collide(box(new Vec2(0, 0), 0), box(new Vec2(1.5, 0.5), 0))!;
    expect(contact.normal.x).toBeCloseTo(1);
    expect(contact.normal.y).toBeCloseTo(0);
    expect(contact.penetration).toBeCloseTo(0.5);
    expect(contact.points.length).toBeGreaterThanOrEqual(1);
  });

  it("detects a rotated box overlapping another", () => {
    const contact = collide(box(new Vec2(0, 0), Math.PI / 4, 1), box(new Vec2(1.2, 0), 0, 1));
    expect(contact).not.toBeNull();
    expect(contact!.penetration).toBeGreaterThan(0);
    expect(contact!.normal.length()).toBeCloseTo(1);
    expect(contact!.points.length).toBeGreaterThanOrEqual(1);
  });

  it("separates two distant rotated boxes", () => {
    expect(collide(box(new Vec2(0, 0), Math.PI / 5, 1), box(new Vec2(10, 0), 0, 1))).toBeNull();
  });

  it("detects a circle against a rotated box", () => {
    const contact = collide(
      new Body({ position: new Vec2(0, 0), shape: new Circle(1) }),
      box(new Vec2(1.4, 0), Math.PI / 4, 1),
    );
    expect(contact).not.toBeNull();
    expect(contact!.penetration).toBeGreaterThan(0);
    expect(contact!.points).toHaveLength(1);
  });
});
