/**
 * The simulation world: bodies advanced with a fixed time step, with collision
 * detection and impulse-based resolution each step.
 *
 * A fixed step keeps the simulation deterministic and stable regardless of the
 * render frame rate. Velocity impulses are iterated a few times per step for
 * stable stacks, then a single positional correction removes residual overlap.
 */
import { Body } from "./body";
import { detectCollisions } from "./collision";
import { Vec2 } from "./math/vec2";
import { correctPosition } from "./resolve";
import { ContactSolver } from "./solver";
import type { Constraint } from "./constraints";

export interface WorldOptions {
  gravity?: Vec2;
  fixedDelta?: number;
  maxSubSteps?: number;
  velocityIterations?: number;
  constraintIterations?: number;
  linearDamping?: number;
  angularDamping?: number;
}

export class World {
  bodies: Body[] = [];
  constraints: Constraint[] = [];
  gravity: Vec2;
  readonly fixedDelta: number;
  readonly maxSubSteps: number;
  readonly velocityIterations: number;
  readonly constraintIterations: number;
  readonly linearDamping: number;
  readonly angularDamping: number;
  private accumulator = 0;
  private solver = new ContactSolver();

  constructor(options: WorldOptions = {}) {
    this.gravity = options.gravity ?? new Vec2(0, 9.81);
    this.fixedDelta = options.fixedDelta ?? 1 / 60;
    this.maxSubSteps = options.maxSubSteps ?? 5;
    this.velocityIterations = options.velocityIterations ?? 8;
    this.constraintIterations = options.constraintIterations ?? 4;
    this.linearDamping = options.linearDamping ?? 0;
    this.angularDamping = options.angularDamping ?? 0;
  }

  add(body: Body): Body {
    this.bodies.push(body);
    return body;
  }

  addConstraint(constraint: Constraint): Constraint {
    this.constraints.push(constraint);
    return constraint;
  }

  /** Run exactly one fixed physics step: integrate, then detect and resolve. */
  step(): void {
    for (const constraint of this.constraints) {
      constraint.applyForces?.(this.fixedDelta);
    }
    for (const body of this.bodies) {
      body.integrate(this.fixedDelta, this.gravity, this.linearDamping, this.angularDamping);
    }
    const pairs = detectCollisions(this.bodies);
    this.solver.solve(pairs, this.velocityIterations);
    for (const pair of pairs) {
      correctPosition(pair.a, pair.b, pair.contact);
    }
    for (let iteration = 0; iteration < this.constraintIterations; iteration += 1) {
      for (const constraint of this.constraints) {
        constraint.solve?.();
      }
    }
  }

  /** Advance by a frame's elapsed time; returns how many fixed steps ran. */
  update(frameTime: number): number {
    this.accumulator += frameTime;
    let steps = 0;
    while (this.accumulator >= this.fixedDelta && steps < this.maxSubSteps) {
      this.step();
      this.accumulator -= this.fixedDelta;
      steps += 1;
    }
    return steps;
  }
}
