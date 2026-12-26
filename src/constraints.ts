/**
 * Constraints that link two bodies.
 *
 * A DistanceConstraint keeps two bodies a fixed distance apart (a rigid rod, or a
 * rope/chain when several are chained), solved by a positional correction split
 * by inverse mass. A SpringConstraint pulls bodies toward a rest length with a
 * Hooke's-law force plus damping, applied before integration. A static body acts
 * as an immovable anchor.
 */
import { Body } from "./body";
import { Vec2 } from "./math/vec2";

export interface Constraint {
  /** Forces applied before integration (springs). */
  applyForces?(dt: number): void;
  /** Positional solve after integration (rigid distance). */
  solve?(): void;
}

export class DistanceConstraint implements Constraint {
  readonly length: number;

  constructor(
    public readonly a: Body,
    public readonly b: Body,
    length?: number,
    /** 0..1: how strongly to enforce the distance each solve (1 = rigid). */
    public readonly stiffness: number = 1,
  ) {
    this.length = length ?? b.position.distanceTo(a.position);
  }

  solve(): void {
    const invMassSum = this.a.inverseMass + this.b.inverseMass;
    if (invMassSum === 0) {
      return;
    }
    const delta = this.b.position.sub(this.a.position);
    const distance = delta.length();
    if (distance === 0) {
      return;
    }
    const error = (distance - this.length) / distance;
    const correction = delta.scale((this.stiffness * error) / invMassSum);
    this.a.position = this.a.position.add(correction.scale(this.a.inverseMass));
    this.b.position = this.b.position.sub(correction.scale(this.b.inverseMass));

    // Cancel the relative velocity along the rod so a rigid link does not let
    // gravity keep accumulating speed along its axis.
    const direction = delta.scale(1 / distance);
    const relativeAlong = this.b.velocity.sub(this.a.velocity).dot(direction);
    const velocityCorrection = direction.scale(
      (this.stiffness * relativeAlong) / invMassSum,
    );
    this.a.velocity = this.a.velocity.add(
      velocityCorrection.scale(this.a.inverseMass),
    );
    this.b.velocity = this.b.velocity.sub(
      velocityCorrection.scale(this.b.inverseMass),
    );
  }
}

export class SpringConstraint implements Constraint {
  constructor(
    public readonly a: Body,
    public readonly b: Body,
    public readonly restLength: number,
    public readonly stiffness: number,
    public readonly damping: number = 0,
  ) {}

  applyForces(): void {
    const delta = this.b.position.sub(this.a.position);
    const distance = delta.length();
    if (distance === 0) {
      return;
    }
    const direction = delta.scale(1 / distance);
    const displacement = distance - this.restLength;
    const relativeVelocity = this.b.velocity.sub(this.a.velocity).dot(direction);
    const magnitude = -this.stiffness * displacement - this.damping * relativeVelocity;
    const force = direction.scale(magnitude);
    this.b.applyForce(force);
    this.a.applyForce(force.negate());
  }
}


export class MouseConstraint implements Constraint {
  public target: Vec2;

  constructor(
    public readonly body: Body,
    /** Attachment point in the body's local frame (so torque follows the grab). */
    public readonly localAnchor: Vec2,
    target: Vec2,
    /** Response frequency in rad/s (how snappy the drag feels). */
    public readonly frequency = 9,
    /** Damping ratio (1 = critically damped, no overshoot). */
    public readonly dampingRatio = 1,
  ) {
    this.target = target;
  }

  /** World position of the grabbed point, following the body's rotation. */
  worldAnchor(): Vec2 {
    return this.body.position.add(this.localAnchor.rotate(this.body.angle));
  }

  applyForces(): void {
    const anchor = this.worldAnchor();
    // A mass-scaled, critically damped spring at the grabbed point. Scaling by
    // mass makes the feel independent of body size; capping the TOTAL force
    // (pull minus damping) keeps an explicit integrator from blowing up when
    // the point whips around during a fast drag.
    const stiffness = this.body.mass * this.frequency * this.frequency;
    const damping = 2 * this.body.mass * this.dampingRatio * this.frequency;
    const pull = this.target.sub(anchor).scale(stiffness);
    const resist = this.body.velocityAtPoint(anchor).scale(damping);
    let force = pull.sub(resist);
    const maxForce = this.body.mass * 4000;
    if (force.lengthSq() > maxForce * maxForce) {
      force = force.normalize().scale(maxForce);
    }
    this.body.applyForceAtPoint(force, anchor);
  }
}
