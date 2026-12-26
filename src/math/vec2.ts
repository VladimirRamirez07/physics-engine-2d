/**
 * An immutable 2D vector.
 *
 * Every operation returns a new vector, which keeps the math easy to read and
 * test. This is the foundation the whole engine is built on: positions,
 * velocities, forces and contact normals are all Vec2 values.
 */
export class Vec2 {
  constructor(
    public readonly x: number,
    public readonly y: number,
  ) {}

  static zero(): Vec2 {
    return new Vec2(0, 0);
  }

  add(other: Vec2): Vec2 {
    return new Vec2(this.x + other.x, this.y + other.y);
  }

  sub(other: Vec2): Vec2 {
    return new Vec2(this.x - other.x, this.y - other.y);
  }

  scale(scalar: number): Vec2 {
    return new Vec2(this.x * scalar, this.y * scalar);
  }

  negate(): Vec2 {
    return new Vec2(-this.x, -this.y);
  }

  dot(other: Vec2): number {
    return this.x * other.x + this.y * other.y;
  }

  /** The 2D scalar cross product (z component of the 3D cross). */
  cross(other: Vec2): number {
    return this.x * other.y - this.y * other.x;
  }

  lengthSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  length(): number {
    return Math.sqrt(this.lengthSq());
  }

  /** The unit vector in the same direction; a zero vector stays zero. */
  normalize(): Vec2 {
    const len = this.length();
    return len === 0 ? Vec2.zero() : new Vec2(this.x / len, this.y / len);
  }

  /** The left-hand perpendicular vector. */
  rotate(angle: number): Vec2 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Vec2(this.x * c - this.y * s, this.x * s + this.y * c);
  }

  perp(): Vec2 {
    return new Vec2(-this.y, this.x);
  }

  distanceTo(other: Vec2): number {
    return this.sub(other).length();
  }
}
