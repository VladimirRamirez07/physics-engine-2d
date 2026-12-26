/**
 * Impulse-based collision response with rotation.
 *
 * For every contact point we compute the relative velocity of the two bodies at
 * that point (including their spin), then apply a normal impulse (with
 * restitution) and a Coulomb-clamped friction impulse. Each impulse changes both
 * linear and angular velocity, so an off-center hit makes a body rotate. A
 * separate linear positional correction removes residual overlap.
 */
import { Body } from "./body";
import type { Contact } from "./collision";
import { Vec2 } from "./math/vec2";

const EPS = 1e-9;
const CORRECTION_PERCENT = 0.8;
const CORRECTION_SLOP = 0.01;

function velocityAt(body: Body, r: Vec2): Vec2 {
  return body.velocity.add(r.perp().scale(body.angularVelocity));
}

function applyImpulse(body: Body, impulse: Vec2, r: Vec2): void {
  body.velocity = body.velocity.add(impulse.scale(body.inverseMass));
  body.angularVelocity += body.inverseInertia * r.cross(impulse);
}

function effectiveMass(a: Body, b: Body, rA: Vec2, rB: Vec2, direction: Vec2): number {
  const rnA = rA.cross(direction);
  const rnB = rB.cross(direction);
  return (
    a.inverseMass +
    b.inverseMass +
    a.inverseInertia * rnA * rnA +
    b.inverseInertia * rnB * rnB
  );
}

/** Apply normal and friction impulses at each contact point. */
export function resolveVelocity(a: Body, b: Body, contact: Contact): void {
  if (a.inverseMass + b.inverseMass === 0) {
    return;
  }
  const restitution = Math.min(a.restitution, b.restitution);
  const mu = Math.sqrt(a.friction * b.friction);
  const normal = contact.normal;
  const count = contact.points.length || 1;

  for (const point of contact.points) {
    const rA = point.sub(a.position);
    const rB = point.sub(b.position);

    const relative = velocityAt(b, rB).sub(velocityAt(a, rA));
    const velAlongNormal = relative.dot(normal);
    if (velAlongNormal > 0) {
      continue; // separating at this point
    }

    const massNormal = effectiveMass(a, b, rA, rB, normal);
    if (massNormal <= EPS) {
      continue;
    }
    const jn = (-(1 + restitution) * velAlongNormal) / massNormal / count;
    const normalImpulse = normal.scale(jn);
    applyImpulse(a, normalImpulse.negate(), rA);
    applyImpulse(b, normalImpulse, rB);

    // Friction impulse along the tangent, clamped by the Coulomb limit.
    const relativeNow = velocityAt(b, rB).sub(velocityAt(a, rA));
    let tangent = relativeNow.sub(normal.scale(relativeNow.dot(normal)));
    if (tangent.lengthSq() <= EPS) {
      continue;
    }
    tangent = tangent.normalize();
    const massTangent = effectiveMass(a, b, rA, rB, tangent);
    if (massTangent <= EPS) {
      continue;
    }
    let jt = -relativeNow.dot(tangent) / massTangent / count;
    const maxFriction = jn * mu;
    jt = Math.max(-maxFriction, Math.min(maxFriction, jt));
    const frictionImpulse = tangent.scale(jt);
    applyImpulse(a, frictionImpulse.negate(), rA);
    applyImpulse(b, frictionImpulse, rB);
  }
}

/** Push the bodies apart to remove residual penetration (linear only). */
export function correctPosition(a: Body, b: Body, contact: Contact): void {
  const invMassSum = a.inverseMass + b.inverseMass;
  if (invMassSum === 0) {
    return;
  }
  const depth = Math.max(contact.penetration - CORRECTION_SLOP, 0);
  const correction = contact.normal.scale((depth / invMassSum) * CORRECTION_PERCENT);
  a.position = a.position.sub(correction.scale(a.inverseMass));
  b.position = b.position.add(correction.scale(b.inverseMass));
}

/** Resolve a contact's velocity and position in one call (used in tests). */
export function resolveContact(a: Body, b: Body, contact: Contact): void {
  resolveVelocity(a, b, contact);
  correctPosition(a, b, contact);
}
