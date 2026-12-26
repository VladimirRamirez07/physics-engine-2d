/**
 * Narrow-phase collision detection: contact manifolds between two bodies.
 *
 * A Contact carries the collision normal (a unit vector pointing from body A to
 * body B) and the penetration depth (how deep they overlap). Boxes are
 * axis-aligned (the engine has no rotation yet), so box/box reduces to an AABB
 * overlap and circle/box to a circle-versus-AABB test. ``detectCollisions``
 * pairs a cheap AABB broad phase with these exact tests.
 */
import { Body } from "./body";
import { Vec2 } from "./math/vec2";
import { Box, Circle } from "./shapes";

const EPS = 1e-12;

export interface Contact {
  /** Unit vector pointing from body A toward body B. */
  normal: Vec2;
  /** Overlap depth along the normal (always positive for a real contact). */
  penetration: number;
}

export interface CollisionPair {
  a: Body;
  b: Body;
  contact: Contact;
}

function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

function circleVsCircle(
  aPos: Vec2,
  aRadius: number,
  bPos: Vec2,
  bRadius: number,
): Contact | null {
  const delta = bPos.sub(aPos);
  const distance = delta.length();
  const radii = aRadius + bRadius;
  if (distance >= radii) {
    return null;
  }
  const normal = distance > EPS ? delta.scale(1 / distance) : new Vec2(1, 0);
  return { normal, penetration: radii - distance };
}

function circleVsBox(
  circlePos: Vec2,
  radius: number,
  boxPos: Vec2,
  box: Box,
): Contact | null {
  const aabb = box.aabb(boxPos);
  const { min, max } = aabb;
  const closest = new Vec2(
    clamp(circlePos.x, min.x, max.x),
    clamp(circlePos.y, min.y, max.y),
  );

  if (!aabb.contains(circlePos)) {
    const toBox = closest.sub(circlePos); // from circle (A) toward box (B)
    const distance = toBox.length();
    if (distance >= radius) {
      return null;
    }
    const normal = distance > EPS ? toBox.scale(1 / distance) : new Vec2(1, 0);
    return { normal, penetration: radius - distance };
  }

  // Circle center is inside the box: push it out through the nearest face.
  const left = circlePos.x - min.x;
  const right = max.x - circlePos.x;
  const bottom = circlePos.y - min.y;
  const top = max.y - circlePos.y;
  const nearest = Math.min(left, right, bottom, top);

  let exitDirection: Vec2;
  if (nearest === left) {
    exitDirection = new Vec2(-1, 0);
  } else if (nearest === right) {
    exitDirection = new Vec2(1, 0);
  } else if (nearest === bottom) {
    exitDirection = new Vec2(0, -1);
  } else {
    exitDirection = new Vec2(0, 1);
  }
  // exitDirection moves the circle (A) out, i.e. it is -normal.
  return { normal: exitDirection.negate(), penetration: radius + nearest };
}

function boxVsBox(aPos: Vec2, a: Box, bPos: Vec2, b: Box): Contact | null {
  const aabbA = a.aabb(aPos);
  const aabbB = b.aabb(bPos);
  const overlapX =
    Math.min(aabbA.max.x, aabbB.max.x) - Math.max(aabbA.min.x, aabbB.min.x);
  const overlapY =
    Math.min(aabbA.max.y, aabbB.max.y) - Math.max(aabbA.min.y, aabbB.min.y);
  if (overlapX <= 0 || overlapY <= 0) {
    return null;
  }
  if (overlapX < overlapY) {
    const sign = aPos.x < bPos.x ? 1 : -1;
    return { normal: new Vec2(sign, 0), penetration: overlapX };
  }
  const sign = aPos.y < bPos.y ? 1 : -1;
  return { normal: new Vec2(0, sign), penetration: overlapY };
}

/** Compute the contact between two bodies, or null if they are not touching. */
export function collide(a: Body, b: Body): Contact | null {
  const sa = a.shape;
  const sb = b.shape;

  if (sa instanceof Circle && sb instanceof Circle) {
    return circleVsCircle(a.position, sa.radius, b.position, sb.radius);
  }
  if (sa instanceof Circle && sb instanceof Box) {
    return circleVsBox(a.position, sa.radius, b.position, sb);
  }
  if (sa instanceof Box && sb instanceof Circle) {
    const contact = circleVsBox(b.position, sb.radius, a.position, sa);
    return contact ? { normal: contact.normal.negate(), penetration: contact.penetration } : null;
  }
  if (sa instanceof Box && sb instanceof Box) {
    return boxVsBox(a.position, sa, b.position, sb);
  }
  return null;
}

/** Broad phase (AABB) plus narrow phase over all unique body pairs. */
export function detectCollisions(bodies: Body[]): CollisionPair[] {
  const pairs: CollisionPair[] = [];
  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      const a = bodies[i];
      const b = bodies[j];
      if (a.isStatic && b.isStatic) {
        continue;
      }
      if (!a.aabb().overlaps(b.aabb())) {
        continue;
      }
      const contact = collide(a, b);
      if (contact) {
        pairs.push({ a, b, contact });
      }
    }
  }
  return pairs;
}
