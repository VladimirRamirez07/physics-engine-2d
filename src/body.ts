/**
 * A rigid body with linear dynamics and a collision shape.
 *
 * Bodies translate under forces and gravity (no rotation yet). A body with mass
 * 0 or infinity is static: it never moves and acts as immovable ground or walls.
 * Integration uses semi-implicit Euler, which is stable for games.
 */
import { Vec2 } from "./math/vec2";
import { AABB, Circle, type Shape } from "./shapes";

export interface BodyOptions {
  position?: Vec2;
  velocity?: Vec2;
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
  position: Vec2;
  velocity: Vec2;
  force: Vec2;
  readonly mass: number;
  readonly inverseMass: number;
  restitution: number;
  friction: number;
  shape: Shape;

  constructor(options: BodyOptions = {}) {
    this.position = options.position ?? Vec2.zero();
    this.velocity = options.velocity ?? Vec2.zero();
    this.force = Vec2.zero();
    this.mass = options.mass ?? 1;
    this.inverseMass =
      this.mass === 0 || !Number.isFinite(this.mass) ? 0 : 1 / this.mass;
    this.restitution = options.restitution ?? 0.2;
    this.friction = options.friction ?? 0.2;
    this.shape = options.shape ?? new Circle(0.5);
  }

  get isStatic(): boolean {
    return this.inverseMass === 0;
  }

  /** The body's bounding box at its current position. */
  aabb(): AABB {
    return this.shape.aabb(this.position);
  }

  /** Accumulate a force to be applied on the next integration step. */
  applyForce(force: Vec2): void {
    this.force = this.force.add(force);
  }

  /** Advance the body by dt seconds under its forces, gravity and optional damping. */
  integrate(dt: number, gravity: Vec2, damping = 0): void {
    if (this.isStatic) {
      this.force = Vec2.zero();
      return;
    }
    const acceleration = this.force.scale(this.inverseMass).add(gravity);
    this.velocity = this.velocity.add(acceleration.scale(dt));
    if (damping > 0) {
      this.velocity = this.velocity.scale(1 - damping);
    }
    this.position = this.position.add(this.velocity.scale(dt));
    this.force = Vec2.zero();
  }
}
