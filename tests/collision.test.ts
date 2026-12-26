import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import { collide, detectCollisions } from "../src/collision";
import { Vec2 } from "../src/math/vec2";
import { Box, Circle } from "../src/shapes";

function body(position: Vec2, shape: Body["shape"], mass = 1): Body {
  return new Body({ position, shape, mass });
}

describe("circle vs circle", () => {
  it("reports normal and penetration when overlapping", () => {
    const contact = collide(
      body(new Vec2(0, 0), new Circle(1)),
      body(new Vec2(1, 0), new Circle(1)),
    );
    expect(contact).not.toBeNull();
    expect(contact!.normal).toEqual(new Vec2(1, 0));
    expect(contact!.penetration).toBeCloseTo(1);
  });

  it("returns null when separated", () => {
    const contact = collide(
      body(new Vec2(0, 0), new Circle(1)),
      body(new Vec2(3, 0), new Circle(1)),
    );
    expect(contact).toBeNull();
  });
});

describe("circle vs box", () => {
  it("detects contact from the side", () => {
    const contact = collide(
      body(new Vec2(0, 0), new Circle(1)),
      body(new Vec2(1.5, 0), new Box(1, 1)),
    );
    expect(contact).not.toBeNull();
    expect(contact!.normal.x).toBeCloseTo(1);
    expect(contact!.normal.y).toBeCloseTo(0);
    expect(contact!.penetration).toBeCloseTo(0.5);
  });

  it("flips the normal for box vs circle", () => {
    const contact = collide(
      body(new Vec2(1.5, 0), new Box(1, 1)),
      body(new Vec2(0, 0), new Circle(1)),
    );
    expect(contact).not.toBeNull();
    expect(contact!.normal.x).toBe(-1);
    expect(contact!.normal.y).toBeCloseTo(0);
  });

  it("handles a circle center inside the box", () => {
    const contact = collide(
      body(new Vec2(0, 0), new Circle(0.3)),
      body(new Vec2(0, 0), new Box(1, 1)),
    );
    expect(contact).not.toBeNull();
    expect(contact!.penetration).toBeGreaterThan(0.3);
    expect(contact!.normal.length()).toBeCloseTo(1);
  });
});

describe("box vs box", () => {
  it("uses the minimum-overlap axis", () => {
    const contact = collide(
      body(new Vec2(0, 0), new Box(1, 1)),
      body(new Vec2(1.5, 0.5), new Box(1, 1)),
    );
    expect(contact).not.toBeNull();
    expect(contact!.normal).toEqual(new Vec2(1, 0));
    expect(contact!.penetration).toBeCloseTo(0.5);
  });

  it("returns null when separated", () => {
    const contact = collide(
      body(new Vec2(0, 0), new Box(1, 1)),
      body(new Vec2(3, 0), new Box(1, 1)),
    );
    expect(contact).toBeNull();
  });
});

describe("detectCollisions", () => {
  it("finds overlapping pairs and skips distant ones", () => {
    const a = body(new Vec2(0, 0), new Circle(1));
    const b = body(new Vec2(1, 0), new Circle(1));
    const c = body(new Vec2(50, 50), new Circle(1));
    const pairs = detectCollisions([a, b, c]);
    expect(pairs).toHaveLength(1);
    expect(pairs[0].a).toBe(a);
    expect(pairs[0].b).toBe(b);
  });

  it("ignores pairs of static bodies", () => {
    const a = new Body({ position: new Vec2(0, 0), shape: new Circle(1), mass: 0 });
    const b = new Body({ position: new Vec2(1, 0), shape: new Circle(1), mass: 0 });
    expect(detectCollisions([a, b])).toHaveLength(0);
  });
});
