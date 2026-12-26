/**
 * Canvas renderer for the physics world.
 *
 * Drawing is deliberately separate from the engine: the renderer only reads body
 * positions and shapes and constraint endpoints, so the simulation itself has no
 * dependency on the browser and stays fully unit-testable.
 */
import { Body } from "./body";
import { MouseConstraint } from "./constraints";
import { Box, Circle } from "./shapes";
import { World } from "./world";

const COLORS = {
  background: "#0f1724",
  grid: "#172334",
  staticBody: "#334256",
  dynamicBody: "#2bb3a3",
  dynamicStroke: "#7fe3d6",
  constraint: "#93a2b5",
  spoke: "#0f1724",
  grab: "#f2b134",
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

    ctx.lineWidth = 2;
    for (const constraint of world.constraints) {
      if (constraint instanceof MouseConstraint) {
        const grabbed = constraint.worldAnchor();
        ctx.strokeStyle = COLORS.grab;
        ctx.beginPath();
        ctx.moveTo(grabbed.x, grabbed.y);
        ctx.lineTo(constraint.target.x, constraint.target.y);
        ctx.stroke();
        ctx.fillStyle = COLORS.grab;
        ctx.beginPath();
        ctx.arc(grabbed.x, grabbed.y, 4, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      const link = constraint as { a?: Body; b?: Body };
      if (link.a && link.b) {
        ctx.strokeStyle = COLORS.constraint;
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
      const r = body.shape.radius;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Spoke: a radius line so rolling (rotation) is visible.
      if (!body.isStatic) {
        ctx.strokeStyle = COLORS.spoke;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(body.angle) * r, y + Math.sin(body.angle) * r);
        ctx.stroke();
      }
    } else if (body.shape instanceof Box) {
      const hw = body.shape.halfWidth;
      const hh = body.shape.halfHeight;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(body.angle);
      ctx.fillRect(-hw, -hh, hw * 2, hh * 2);
      ctx.strokeRect(-hw, -hh, hw * 2, hh * 2);
      ctx.restore();
    }
  }
}
