/** Demo entry point (the interactive canvas demo is built in a later phase). */
import { Vec2 } from "./math/vec2";

const gravity = new Vec2(0, 9.81);
// eslint-disable-next-line no-console
console.log(`physics-engine-2d ready. gravity = (${gravity.x}, ${gravity.y}).`);
