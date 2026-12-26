/**
 * Interactive demo: renders a scene, runs the fixed-step simulation on a
 * requestAnimationFrame loop, and lets you drag bodies with the mouse (via a
 * temporary spring to the cursor). Scene buttons switch between demos.
 */
import { Body } from "./body";
import { SpringConstraint } from "./constraints";
import { Vec2 } from "./math/vec2";
import { Renderer } from "./renderer";
import { scenes } from "./scenes";
import { World } from "./world";

const canvas = document.getElementById("scene") as HTMLCanvasElement;
const ctx = canvas.getContext("2d");

if (canvas && ctx) {
  const renderer = new Renderer(ctx, canvas.width, canvas.height);
  let world: World = scenes.Stack(canvas.width, canvas.height);

  // Mouse dragging: a static anchor at the cursor, spring-linked to the grabbed body.
  let anchor: Body | null = null;
  let dragConstraint: SpringConstraint | null = null;

  function pointerPosition(event: MouseEvent): Vec2 {
    const rect = canvas.getBoundingClientRect();
    return new Vec2(event.clientX - rect.left, event.clientY - rect.top);
  }

  canvas.addEventListener("mousedown", (event) => {
    const point = pointerPosition(event);
    const grabbed = world.bodies.find(
      (body) => !body.isStatic && body.aabb().contains(point),
    );
    if (grabbed) {
      anchor = new Body({ mass: 0, position: point });
      dragConstraint = new SpringConstraint(anchor, grabbed, 0, 1200, 60);
      world.addConstraint(dragConstraint);
    }
  });

  window.addEventListener("mousemove", (event) => {
    if (anchor) {
      anchor.position = pointerPosition(event);
    }
  });

  window.addEventListener("mouseup", () => {
    if (dragConstraint) {
      world.constraints = world.constraints.filter((c) => c !== dragConstraint);
      dragConstraint = null;
      anchor = null;
    }
  });

  function loadScene(name: string): void {
    world = scenes[name](canvas.width, canvas.height);
    anchor = null;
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
