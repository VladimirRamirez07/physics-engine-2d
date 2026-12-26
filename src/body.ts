/**
 * A rigid body with linear and angular dynamics.
 *
 * Bodies translate under forces and gravity and rotate under torque. A force
 * applied off-center produces torque, so grabbing a box by a corner makes it
 * spin. A body with mass 0 or infinity is static: it neither moves nor rotates.
 * Integration uses semi-implicit Euler, which is stable for games.
 */
import { Vec2 } from "./math/vec2";
import { AABB, Circle, type Shape } from "./shapes";

export interface BodyOptions {
  position?: Vec2;
  velocity?: Vec2;
  angle?: number;
  angularVelocity?: number;
  /** Mass in kilograms; 0 or Infinity makes the body static. */
  mass?: number;
  /** Bounciness in [0, 1]. */
  restitution?: number;
  /** Coulomb friction coefficient. */
  friction?: number;
  /** Collision shape centered on the body (defaults to a unit circle). */
  shape?: Shape;
}

export class Body {
  private static nextId = 0;
  readonly id: number = Body.nextId++;
  position: Vec2;
  velocity: Vec2;
  force: Vec2;
  angle: number;
  angularVelocity: number;
  torque: number;
  readonly mass: number;
  readonly inverseMass: number;
  readonly inverseInertia: number;
  restitution: number;
  friction: number;
  shape: Shape;

  constructor(options: BodyOptions = {}) {
    this.position = options.position ?? Vec2.zero();
    this.velocity = options.velocity ?? Vec2.zero();
    this.force = Vec2.zero();
    this.angle = options.angle ?? 0;
    this.angularVelocity = options.angularVelocity ?? 0;
    this.torque = 0;
    this.mass = options.mass ?? 1;
    this.inverseMass =
      this.mass === 0 || !Number.isFinite(this.mass) ? 0 : 1 / this.mass;
    this.shape = options.shape ?? new Circle(0.5);
    const inertia = this.shape.momentOfInertia(this.mass);
    this.inverseInertia =
      this.inverseMass === 0 || inertia === 0 || !Number.isFinite(inertia)
        ? 0
        : 1 / inertia;
    this.restitution = options.restitution ?? 0.2;
    this.friction = options.friction ?? 0.2;
  }

  get isStatic(): boolean {
    return this.inverseMass === 0;
  }

  /** The body's axis-aligned bounding box at its current position. */
  aabb(): AABB {
    return this.shape.aabb(this.position);
  }

  /** Accumulate a force through the center of mass (no torque). */
  applyForce(force: Vec2): void {
    this.force = this.force.add(force);
  }

  /** Accumulate a force at a world point, producing linear force and torque. */
  applyForceAtPoint(force: Vec2, point: Vec2): void {
    this.force = this.force.add(force);
    this.torque += point.sub(this.position).cross(force);
  }

  /** Velocity of the material point at a world location (includes spin). */
  velocityAtPoint(point: Vec2): Vec2 {
    const r = point.sub(this.position);
    return this.velocity.add(r.perp().scale(this.angularVelocity));
  }

  /** Advance the body by dt seconds under its forces, gravity and optional damping. */
  integrate(dt: number, gravity: Vec2, damping = 0, angularDamping = 0): void {
    if (this.isStatic) {
      this.force = Vec2.zero();
      this.torque = 0;
      return;
    }
    const acceleration = this.force.scale(this.inverseMass).add(gravity);
    this.velocity = this.velocity.add(acceleration.scale(dt));
    this.angularVelocity += this.torque * this.inverseInertia * dt;
    if (damping > 0) {
      this.velocity = this.velocity.scale(1 - damping);
    }
    if (angularDamping > 0) {
      this.angularVelocity *= 1 - angularDamping;
    }
    this.position = this.position.add(this.velocity.scale(dt));
    this.angle += this.angularVelocity * dt;
    this.force = Vec2.zero();
    this.torque = 0;
  }
}
