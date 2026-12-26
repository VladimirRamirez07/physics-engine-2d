import { describe, expect, it } from "vitest";

import { Body } from "../src/body";
import { collide } from "../src/collision";
import { Vec2 } from "../src/math/vec2";
import { correctPosition, resolveVelocity } from "../src/resolve";
import { Box, Circle } from "../src/shapes";

describe("resolveVelocity", () => {
  it("swaps velocities for an elastic head-on collision (equal mass)", () => {
    const a = new Body({ position: new Vec2(0, 0), velocity: new Vec2(1, 0), shape: new Circle(1), restitution: 1, friction: 0 });
    const b = new Body({ position: new Vec2(1.5, 0), velocity: new Vec2(-1, 0), shape: new Circle(1), restitution: 1, friction: 0 });
    resolveVelocity(a, b, collide(a, b)!);
    expect(a.velocity.x).toBeCloseTo(-1);
    expect(b.velocity.x).toBeCloseTo(1);
  });

  it("brings both to rest for a perfectly inelastic collision", () => {
    const a = new Body({ position: new Vec2(0, 0), velocity: new Vec2(1, 0), shape: new Circle(1), restitution: 0, friction: 0 });
    const b = new Body({ position: new Vec2(1.5, 0), velocity: new Vec2(-1, 0), shape: new Circle(1), restitution: 0, friction: 0 });
    resolveVelocity(a, b, collide(a, b)!);
    expect(a.velocity.x).toBeCloseTo(0);
    expect(b.velocity.x).toBeCloseTo(0);
  });

  it("bounces a body off a static one by its restitution", () => {
    const a = new Body({ position: new Vec2(0, 0), velocity: new Vec2(2, 0), shape: new Circle(1), restitution: 0.2, friction: 0 });
    const ground = new Body({ mass: 0, position: new Vec2(1.5, 0), shape: new Box(1, 1), restitution: 0.2, friction: 0 });
    resolveVelocity(a, ground, collide(a, ground)!);
    expect(a.velocity.x).toBeCloseTo(-0.4);
    expect(ground.velocity).toEqual(Vec2.zero());
  });

  it("does nothing when bodies are separating", () => {
    const a = new Body({ position: new Vec2(0, 0), velocity: new Vec2(-1, 0), shape: new Circle(1) });
    const b = new Body({ position: new Vec2(1.5, 0), velocity: new Vec2(1, 0), shape: new Circle(1) });
    resolveVelocity(a, b, collide(a, b)!);
    expect(a.velocity.x).toBeCloseTo(-1);
    expect(b.velocity.x).toBeCloseTo(1);
  });
});

describe("correctPosition", () => {
  it("pushes overlapping bodies apart", () => {
    const a = new Body({ position: new Vec2(0, 0), shape: new Circle(1) });
    const b = new Body({ position: new Vec2(1, 0), shape: new Circle(1) });
    correctPosition(a, b, collide(a, b)!);
    expect(a.position.x).toBeLessThan(0);
    expect(b.position.x).toBeGreaterThan(1);
  });

  it("leaves a static body in place", () => {
    const a = new Body({ position: new Vec2(0, 0), shape: new Circle(1) });
    const ground = new Body({ mass: 0, position: new Vec2(1.5, 0), shape: new Box(1, 1) });
    const before = ground.position;
    correctPosition(a, ground, collide(a, ground)!);
    expect(ground.position).toEqual(before);
    expect(a.position.x).toBeLessThan(0);
  });
});
