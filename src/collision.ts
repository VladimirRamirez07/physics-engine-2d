/**
 * Narrow-phase collision detection with contact manifolds, for oriented bodies.
 *
 * A Contact carries the collision normal (unit vector from body A to body B), the
 * penetration depth, and one or two world contact points. Oriented boxes use the
 * Separating Axis Theorem over their four face normals; contact points are the
 * penetrating corners of each box inside the other. Circles use closest-point
 * tests in the box's local frame. The contact points are what let the resolver
 * produce torque, so an off-center hit makes a body spin.
 */
import { Body } from "./body";
import { Vec2 } from "./math/vec2";
import { Box, Circle } from "./shapes";

const EPS = 1e-9;

export interface Contact {
  normal: Vec2;
  penetration: number;
  points: Vec2[];
}

export interface CollisionPair {
  a: Body;
  b: Body;
  contact: Contact;
}

function rotate(v: Vec2, angle: number): Vec2 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return new Vec2(v.x * c - v.y * s, v.x * s + v.y * c);
}

function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

interface OBB {
  center: Vec2;
  ux: Vec2;
  uy: Vec2;
  hw: number;
  hh: number;
  vertices: Vec2[];
}

function makeOBB(center: Vec2, angle: number, box: Box): OBB {
  const ux = rotate(new Vec2(1, 0), angle);
  const uy = rotate(new Vec2(0, 1), angle);
  const { halfWidth: hw, halfHeight: hh } = box;
  const vertices = [
    center.add(ux.scale(hw)).add(uy.scale(hh)),
    center.add(ux.scale(-hw)).add(uy.scale(hh)),
    center.add(ux.scale(-hw)).add(uy.scale(-hh)),
    center.add(ux.scale(hw)).add(uy.scale(-hh)),
  ];
  return { center, ux, uy, hw, hh, vertices };
}

function projectionRadius(obb: OBB, axis: Vec2): number {
  return obb.hw * Math.abs(obb.ux.dot(axis)) + obb.hh * Math.abs(obb.uy.dot(axis));
}

function pointInOBB(point: Vec2, obb: OBB): boolean {
  const d = point.sub(obb.center);
  return (
    Math.abs(d.dot(obb.ux)) <= obb.hw + EPS &&
    Math.abs(d.dot(obb.uy)) <= obb.hh + EPS
  );
}

function circleVsCircle(aPos: Vec2, aR: number, bPos: Vec2, bR: number): Contact | null {
  const delta = bPos.sub(aPos);
  const distance = delta.length();
  const radii = aR + bR;
  if (distance >= radii) {
    return null;
  }
  const normal = distance > EPS ? delta.scale(1 / distance) : new Vec2(1, 0);
  const point = aPos.add(normal.scale(aR - (radii - distance) / 2));
  return { normal, penetration: radii - distance, points: [point] };
}

/** Normal points from the circle (A) toward the box (B). */
function circleVsBox(
  circlePos: Vec2,
  radius: number,
  boxCenter: Vec2,
  boxAngle: number,
  box: Box,
): Contact | null {
  const local = rotate(circlePos.sub(boxCenter), -boxAngle);
  const { halfWidth: hw, halfHeight: hh } = box;
  const inside = Math.abs(local.x) <= hw && Math.abs(local.y) <= hh;

  if (!inside) {
    const clamped = new Vec2(clamp(local.x, -hw, hw), clamp(local.y, -hh, hh));
    const diff = local.sub(clamped); // box surface -> circle center (local)
    const distance = diff.length();
    if (distance >= radius) {
      return null;
    }
    const dirLocal = distance > EPS ? diff.scale(1 / distance) : new Vec2(1, 0);
    const normal = rotate(dirLocal, boxAngle).negate(); // circle (A) -> box (B)
    const point = boxCenter.add(rotate(clamped, boxAngle));
    return { normal, penetration: radius - distance, points: [point] };
  }

  const left = local.x + hw;
  const right = hw - local.x;
  const bottom = local.y + hh;
  const top = hh - local.y;
  const nearest = Math.min(left, right, bottom, top);
  let exitLocal: Vec2;
  let faceLocal: Vec2;
  if (nearest === left) {
    exitLocal = new Vec2(-1, 0);
    faceLocal = new Vec2(-hw, local.y);
  } else if (nearest === right) {
    exitLocal = new Vec2(1, 0);
    faceLocal = new Vec2(hw, local.y);
  } else if (nearest === bottom) {
    exitLocal = new Vec2(0, -1);
    faceLocal = new Vec2(local.x, -hh);
  } else {
    exitLocal = new Vec2(0, 1);
    faceLocal = new Vec2(local.x, hh);
  }
  const normal = rotate(exitLocal, boxAngle).negate(); // circle (A) -> box (B)
  const point = boxCenter.add(rotate(faceLocal, boxAngle));
  return { normal, penetration: radius + nearest, points: [point] };
}

function boxVsBox(a: OBB, b: OBB): Contact | null {
  const axes = [a.ux, a.uy, b.ux, b.uy];
  let minOverlap = Infinity;
  let normal = new Vec2(1, 0);
  const centerDelta = b.center.sub(a.center);

  for (const axis of axes) {
    const overlap =
      projectionRadius(a, axis) + projectionRadius(b, axis) - Math.abs(centerDelta.dot(axis));
    if (overlap <= 0) {
      return null;
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      normal = centerDelta.dot(axis) < 0 ? axis.negate() : axis; // orient A -> B
    }
  }

  const points: Vec2[] = [];
  for (const vertex of b.vertices) {
    if (pointInOBB(vertex, a)) {
      points.push(vertex);
    }
  }
  for (const vertex of a.vertices) {
    if (pointInOBB(vertex, b)) {
      points.push(vertex);
    }
  }
  if (points.length === 0) {
    points.push(a.center.add(b.center).scale(0.5));
  }

  return { normal, penetration: minOverlap, points: points.slice(0, 2) };
}

export function collide(a: Body, b: Body): Contact | null {
  const sa = a.shape;
  const sb = b.shape;

  if (sa instanceof Circle && sb instanceof Circle) {
    return circleVsCircle(a.position, sa.radius, b.position, sb.radius);
  }
  if (sa instanceof Circle && sb instanceof Box) {
    return circleVsBox(a.position, sa.radius, b.position, b.angle, sb);
  }
  if (sa instanceof Box && sb instanceof Circle) {
    const contact = circleVsBox(b.position, sb.radius, a.position, a.angle, sa);
    return contact
      ? { normal: contact.normal.negate(), penetration: contact.penetration, points: contact.points }
      : null;
  }
  if (sa instanceof Box && sb instanceof Box) {
    return boxVsBox(makeOBB(a.position, a.angle, sa), makeOBB(b.position, b.angle, sb));
  }
  return null;
}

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
