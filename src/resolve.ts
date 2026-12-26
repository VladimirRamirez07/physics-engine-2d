/**
 * Impulse-based collision response.
 *
 * For each contact we apply an impulse along the normal so the bodies stop
 * interpenetrating and bounce according to their restitution, then a tangential
 * (friction) impulse clamped by the Coulomb model. A separate positional
 * correction nudges the bodies apart to remove the residual overlap that
 * velocity changes alone leave behind (otherwise stacks slowly sink).
 */
import { Body } from "./body";
import type { Contact } from "./collision";

const EPS = 1e-12;
const CORRECTION_PERCENT = 0.8;
const CORRECTION_SLOP = 0.01;

/** Apply normal and friction impulses to separate the bodies' velocities. */
export function resolveVelocity(a: Body, b: Body, contact: Contact): void {
  const invMassSum = a.inverseMass + b.inverseMass;
  if (invMassSum === 0) {
    return;
  }

  const { normal } = contact;
  const relative = b.velocity.sub(a.velocity);
  const velAlongNormal = relative.dot(normal);
  if (velAlongNormal > 0) {
    return; // already separating
  }

  const restitution = Math.min(a.restitution, b.restitution);
  const j = (-(1 + restitution) * velAlongNormal) / invMassSum;
  const impulse = normal.scale(j);
  a.velocity = a.velocity.sub(impulse.scale(a.inverseMass));
  b.velocity = b.velocity.add(impulse.scale(b.inverseMass));

  // Friction: impulse along the tangent, clamped by the Coulomb limit.
  const relativeAfterTangent = b.velocity.sub(a.velocity);
  let tangent = relativeAfterTangent.sub(
    normal.scale(relativeAfterTangent.dot(normal)),
  );
  if (tangent.lengthSq() <= EPS) {
    return;
  }
  tangent = tangent.normalize();
  const jt = -relativeAfterTangent.dot(tangent) / invMassSum;
  const mu = Math.sqrt(a.friction * b.friction);
  const frictionImpulse =
    Math.abs(jt) < j * mu ? tangent.scale(jt) : tangent.scale(-j * mu);
  a.velocity = a.velocity.sub(frictionImpulse.scale(a.inverseMass));
  b.velocity = b.velocity.add(frictionImpulse.scale(b.inverseMass));
}

/** Push the bodies apart to remove residual penetration (Baumgarte-style). */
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
