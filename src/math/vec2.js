/**
 * An immutable 2D vector.
 *
 * Every operation returns a new vector, which keeps the math easy to read and
 * test. This is the foundation the whole engine is built on: positions,
 * velocities, forces and contact normals are all Vec2 values.
 */
export class Vec2 {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    static zero() {
        return new Vec2(0, 0);
    }
    add(other) {
        return new Vec2(this.x + other.x, this.y + other.y);
    }
    sub(other) {
        return new Vec2(this.x - other.x, this.y - other.y);
    }
    scale(scalar) {
        return new Vec2(this.x * scalar, this.y * scalar);
    }
    negate() {
        return new Vec2(-this.x, -this.y);
    }
    dot(other) {
        return this.x * other.x + this.y * other.y;
    }
    /** The 2D scalar cross product (z component of the 3D cross). */
    cross(other) {
        return this.x * other.y - this.y * other.x;
    }
    lengthSq() {
        return this.x * this.x + this.y * this.y;
    }
    length() {
        return Math.sqrt(this.lengthSq());
    }
    /** The unit vector in the same direction; a zero vector stays zero. */
    normalize() {
        const len = this.length();
        return len === 0 ? Vec2.zero() : new Vec2(this.x / len, this.y / len);
    }
    /** The left-hand perpendicular vector. */
    perp() {
        return new Vec2(-this.y, this.x);
    }
    distanceTo(other) {
        return this.sub(other).length();
    }
}
