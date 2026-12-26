/**
 * The simulation world: a set of bodies advanced with a fixed time step.
 *
 * A fixed step keeps the simulation deterministic and stable regardless of the
 * render frame rate. ``update`` accumulates real frame time and runs as many
 * fixed steps as fit, clamped so a long pause cannot trigger a runaway number of
 * steps (the "spiral of death").
 */
import { Body } from "./body";
import { Vec2 } from "./math/vec2";

export interface WorldOptions {
  gravity?: Vec2;
  fixedDelta?: number;
  maxSubSteps?: number;
}

export class World {
  bodies: Body[] = [];
  gravity: Vec2;
  readonly fixedDelta: number;
  readonly maxSubSteps: number;
  private accumulator = 0;

  constructor(options: WorldOptions = {}) {
    this.gravity = options.gravity ?? new Vec2(0, 9.81);
    this.fixedDelta = options.fixedDelta ?? 1 / 60;
    this.maxSubSteps = options.maxSubSteps ?? 5;
  }

  add(body: Body): Body {
    this.bodies.push(body);
    return body;
  }

  /** Run exactly one fixed physics step. */
  step(): void {
    for (const body of this.bodies) {
      body.integrate(this.fixedDelta, this.gravity);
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
