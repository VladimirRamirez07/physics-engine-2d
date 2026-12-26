/**
 * Warm-started sequential-impulse contact solver.
 *
 * Holding a tall stack still needs more than one impulse pass: the solver reuses
 * (warm-starts) each contact's accumulated impulse from the previous frame and
 * clamps the running total (normal impulse stays non-negative; friction stays
 * within the Coulomb cone). This converges to a stable resting state so stacks
 * do not drift or topple on their own, while off-center contacts still spin a
 * body and strong hits still knock piles over.
 */
import { Body } from "./body";
import type { CollisionPair } from "./collision";
import { Vec2 } from "./math/vec2";

const RESTITUTION_THRESHOLD = 1; // below this approach speed, no bounce (avoids jitter)

interface PointConstraint {
  point: Vec2;
  rA: Vec2;
  rB: Vec2;
  massNormal: number;
  massTangent: number;
  restitutionTarget: number;
  normalImpulse: number;
  tangentImpulse: number;
  key: string;
}

interface PairConstraint {
  a: Body;
  b: Body;
  normal: Vec2;
  friction: number;
  points: PointConstraint[];
}

function velocityAt(body: Body, r: Vec2): Vec2 {
  return body.velocity.add(r.perp().scale(body.angularVelocity));
}

function applyImpulse(body: Body, impulse: Vec2, r: Vec2): void {
  body.velocity = body.velocity.add(impulse.scale(body.inverseMass));
  body.angularVelocity += body.inverseInertia * r.cross(impulse);
}

function effectiveMass(a: Body, b: Body, rA: Vec2, rB: Vec2, dir: Vec2): number {
  const rnA = rA.cross(dir);
  const rnB = rB.cross(dir);
  return a.inverseMass + b.inverseMass + a.inverseInertia * rnA * rnA + b.inverseInertia * rnB * rnB;
}

export class ContactSolver {
  private cache = new Map<string, { n: number; t: number }>();

  solve(pairs: CollisionPair[], iterations: number): void {
    const next = new Map<string, { n: number; t: number }>();
    const constraints: PairConstraint[] = [];

    for (const pair of pairs) {
      const { a, b, contact } = pair;
      if (a.inverseMass + b.inverseMass === 0) {
        continue;
      }
      const restitution = Math.min(a.restitution, b.restitution);
      const points: PointConstraint[] = [];

      contact.points.forEach((point, index) => {
        const rA = point.sub(a.position);
        const rB = point.sub(b.position);
        const tangent = contact.normal.perp();
        const approach = velocityAt(b, rB).sub(velocityAt(a, rA)).dot(contact.normal);
        const key = `${a.id}:${b.id}:${index}`;
        const cached = this.cache.get(key) ?? { n: 0, t: 0 };
        points.push({
          point,
          rA,
          rB,
          massNormal: effectiveMass(a, b, rA, rB, contact.normal),
          massTangent: effectiveMass(a, b, rA, rB, tangent),
          restitutionTarget: approach < -RESTITUTION_THRESHOLD ? -restitution * approach : 0,
          normalImpulse: cached.n,
          tangentImpulse: cached.t,
          key,
        });
      });

      constraints.push({
        a,
        b,
        normal: contact.normal,
        friction: Math.sqrt(a.friction * b.friction),
        points,
      });
    }

    // Warm start: re-apply last frame's accumulated impulses.
    for (const c of constraints) {
      for (const p of c.points) {
        const tangent = c.normal.perp();
        const impulse = c.normal.scale(p.normalImpulse).add(tangent.scale(p.tangentImpulse));
        applyImpulse(c.a, impulse.negate(), p.rA);
        applyImpulse(c.b, impulse, p.rB);
      }
    }

    // Iterate: accumulate and clamp normal, then friction, impulses.
    for (let iter = 0; iter < iterations; iter += 1) {
      for (const c of constraints) {
        for (const p of c.points) {
          const relN = velocityAt(c.b, p.rB).sub(velocityAt(c.a, p.rA)).dot(c.normal);
          let deltaN = -(relN - p.restitutionTarget) / p.massNormal;
          const oldN = p.normalImpulse;
          p.normalImpulse = Math.max(0, oldN + deltaN);
          deltaN = p.normalImpulse - oldN;
          const normalImpulse = c.normal.scale(deltaN);
          applyImpulse(c.a, normalImpulse.negate(), p.rA);
          applyImpulse(c.b, normalImpulse, p.rB);

          const tangent = c.normal.perp();
          const relT = velocityAt(c.b, p.rB).sub(velocityAt(c.a, p.rA)).dot(tangent);
          let deltaT = -relT / p.massTangent;
          const maxFriction = c.friction * p.normalImpulse;
          const oldT = p.tangentImpulse;
          p.tangentImpulse = Math.max(-maxFriction, Math.min(maxFriction, oldT + deltaT));
          deltaT = p.tangentImpulse - oldT;
          const frictionImpulse = tangent.scale(deltaT);
          applyImpulse(c.a, frictionImpulse.negate(), p.rA);
          applyImpulse(c.b, frictionImpulse, p.rB);
        }
      }
    }

    // Persist accumulated impulses for next frame's warm start.
    for (const c of constraints) {
      for (const p of c.points) {
        next.set(p.key, { n: p.normalImpulse, t: p.tangentImpulse });
      }
    }
    this.cache = next;
  }
}
