/**
 * Canvas renderer for the physics world.
 *
 * Drawing is deliberately separate from the engine: the renderer only reads body
 * positions and shapes and constraint endpoints, so the simulation itself has no
 * dependency on the browser and stays fully unit-testable.
 */
import { Body } from "./body";
import { Box, Circle } from "./shapes";
import { World } from "./world";

const COLORS = {
  background: "#0f1724",
  grid: "#172334",
  staticBody: "#334256",
  dynamicBody: "#2bb3a3",
  dynamicStroke: "#7fe3d6",
  constraint: "#93a2b5",
};

export class Renderer {
  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly width: number,
    private readonly height: number,
  ) {}

  render(world: World): void {
    const { ctx } = this;
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = COLORS.constraint;
    ctx.lineWidth = 2;
    for (const constraint of world.constraints) {
      const link = constraint as { a?: Body; b?: Body };
      if (link.a && link.b) {
        ctx.beginPath();
        ctx.moveTo(link.a.position.x, link.a.position.y);
        ctx.lineTo(link.b.position.x, link.b.position.y);
        ctx.stroke();
      }
    }

    for (const body of world.bodies) {
      this.drawBody(body);
    }
  }

  private drawBody(body: Body): void {
    const { ctx } = this;
    const { x, y } = body.position;
    ctx.fillStyle = body.isStatic ? COLORS.staticBody : COLORS.dynamicBody;
    ctx.strokeStyle = body.isStatic ? COLORS.staticBody : COLORS.dynamicStroke;
    ctx.lineWidth = 2;

    if (body.shape instanceof Circle) {
      ctx.beginPath();
      ctx.arc(x, y, body.shape.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (body.shape instanceof Box) {
      const w = body.shape.halfWidth * 2;
      const h = body.shape.halfHeight * 2;
      ctx.fillRect(x - body.shape.halfWidth, y - body.shape.halfHeight, w, h);
      ctx.strokeRect(x - body.shape.halfWidth, y - body.shape.halfHeight, w, h);
    }
  }
}
