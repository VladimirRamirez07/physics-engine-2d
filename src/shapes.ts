/**
 * Collision shapes and axis-aligned bounding boxes (AABBs).
 *
 * A shape describes a body's geometry around its center; its AABB is the tight
 * upright rectangle that encloses it. AABBs give a cheap first test ("broad
 * phase") to skip pairs that cannot possibly be touching before the exact,
 * costlier collision test.
 */
import { Vec2 } from "./math/vec2";

export class AABB {
  constructor(
    public readonly min: Vec2,
    public readonly max: Vec2,
  ) {}

  /** True if this box and another overlap (touching edges count as overlap). */
  overlaps(other: AABB): boolean {
    return (
      this.min.x <= other.max.x &&
      this.max.x >= other.min.x &&
      this.min.y <= other.max.y &&
      this.max.y >= other.min.y
    );
  }

  /** True if the point lies inside or on the border of this box. */
  contains(point: Vec2): boolean {
    return (
      point.x >= this.min.x &&
      point.x <= this.max.x &&
      point.y >= this.min.y &&
      point.y <= this.max.y
    );
  }
}

export type ShapeKind = "circle" | "box";

export interface Shape {
  readonly kind: ShapeKind;
  /** The AABB of this shape centered at the given position. */
  aabb(center: Vec2): AABB;
}

export class Circle implements Shape {
  readonly kind = "circle";

  constructor(public readonly radius: number) {
    if (radius <= 0) {
      throw new Error("circle radius must be positive");
    }
  }

  aabb(center: Vec2): AABB {
    const r = this.radius;
    return new AABB(
      new Vec2(center.x - r, center.y - r),
      new Vec2(center.x + r, center.y + r),
    );
  }
}

export class Box implements Shape {
  readonly kind = "box";

  constructor(
    public readonly halfWidth: number,
    public readonly halfHeight: number,
  ) {
    if (halfWidth <= 0 || halfHeight <= 0) {
      throw new Error("box half-extents must be positive");
    }
  }

  /** Build a box from its full width and height. */
  static fromSize(width: number, height: number): Box {
    return new Box(width / 2, height / 2);
  }

  aabb(center: Vec2): AABB {
    return new AABB(
      new Vec2(center.x - this.halfWidth, center.y - this.halfHeight),
      new Vec2(center.x + this.halfWidth, center.y + this.halfHeight),
    );
  }
}
