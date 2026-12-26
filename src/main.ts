/**
 * Interactive demo: renders a scene, runs the fixed-step simulation on a
 * requestAnimationFrame loop, and lets you drag bodies with the mouse. The drag
 * grabs the exact point you click on the body, so pulling a corner or edge
 * applies torque and the object tips and tumbles naturally. Scene buttons switch
 * between demos.
 */
import { Body } from "./body";
import { MouseConstraint } from "./constraints";
import { Vec2 } from "./math/vec2";
import { Box, Circle } from "./shapes";
import { Renderer } from "./renderer";
import { scenes } from "./scenes";
import { World } from "./world";

const canvas = document.getElementById("scene") as HTMLCanvasElement;
const ctx = canvas.getContext("2d");

/** The cursor's position in the body's local (unrotated) frame, if inside it. */
function localHit(body: Body, point: Vec2): Vec2 | null {
  const local = point.sub(body.position).rotate(-body.angle);
  if (body.shape instanceof Box) {
    if (Math.abs(local.x) <= body.shape.halfWidth && Math.abs(local.y) <= body.shape.halfHeight) {
      return local;
    }
  } else if (body.shape instanceof Circle) {
    if (local.lengthSq() <= body.shape.radius * body.shape.radius) {
      return local;
    }
  }
  return null;
}

if (canvas && ctx) {
  const renderer = new Renderer(ctx, canvas.width, canvas.height);
  let world: World = scenes.Stack(canvas.width, canvas.height);

  // Mouse dragging: a spring from the cursor to the exact grabbed point on the body.
  let dragConstraint: MouseConstraint | null = null;

  function pointerPosition(event: MouseEvent): Vec2 {
    const rect = canvas.getBoundingClientRect();
    return new Vec2(event.clientX - rect.left, event.clientY - rect.top);
  }

  canvas.addEventListener("mousedown", (event) => {
    const point = pointerPosition(event);
    for (const body of world.bodies) {
      if (body.isStatic) {
        continue;
      }
      const localAnchor = localHit(body, point);
      if (localAnchor) {
        dragConstraint = new MouseConstraint(body, localAnchor, point);
        world.addConstraint(dragConstraint);
        break;
      }
    }
  });

  window.addEventListener("mousemove", (event) => {
    if (dragConstraint) {
      dragConstraint.target = pointerPosition(event);
    }
  });

  window.addEventListener("mouseup", () => {
    if (dragConstraint) {
      world.constraints = world.constraints.filter((c) => c !== dragConstraint);
      dragConstraint = null;
    }
  });

  function loadScene(name: string): void {
    world = scenes[name](canvas.width, canvas.height);
    dragConstraint = null;
  }

  const toolbar = document.getElementById("toolbar");
  if (toolbar) {
    for (const name of Object.keys(scenes)) {
      const button = document.createElement("button");
      button.textContent = name;
      button.addEventListener("click", () => loadScene(name));
      toolbar.appendChild(button);
    }
  }

  let last = performance.now();
  function frame(now: number): void {
    const frameTime = Math.min((now - last) / 1000, 0.05);
    last = now;
    world.update(frameTime);
    renderer.render(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
