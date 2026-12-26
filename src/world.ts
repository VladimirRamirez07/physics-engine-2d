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
import { correctPosition, resolveVelocity } from "./resolve";

export interface WorldOptions {
  gravity?: Vec2;
  fixedDelta?: number;
  maxSubSteps?: number;
  velocityIterations?: number;
}

export class World {
  bodies: Body[] = [];
  gravity: Vec2;
  readonly fixedDelta: number;
  readonly maxSubSteps: number;
  readonly velocityIterations: number;
  private accumulator = 0;

  constructor(options: WorldOptions = {}) {
    this.gravity = options.gravity ?? new Vec2(0, 9.81);
    this.fixedDelta = options.fixedDelta ?? 1 / 60;
    this.maxSubSteps = options.maxSubSteps ?? 5;
    this.velocityIterations = options.velocityIterations ?? 8;
  }

  add(body: Body): Body {
    this.bodies.push(body);
    return body;
  }

  /** Run exactly one fixed physics step: integrate, then detect and resolve. */
  step(): void {
    for (const body of this.bodies) {
      body.integrate(this.fixedDelta, this.gravity);
    }
    const pairs = detectCollisions(this.bodies);
    for (let iteration = 0; iteration < this.velocityIterations; iteration += 1) {
      for (const pair of pairs) {
        resolveVelocity(pair.a, pair.b, pair.contact);
      }
    }
    for (const pair of pairs) {
      correctPosition(pair.a, pair.b, pair.contact);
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
