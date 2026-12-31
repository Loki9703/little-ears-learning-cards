import { tapSlop } from "../play/touch";
import { island } from "./scenery";
import {
  constrain, detail, moveCamera, overview, startCamera, toWorld,
  type Camera, type Point, type Screen,
} from "./world";

const center = { x: island.width / 2, y: island.height / 2 };
type Framing = (screen: Screen) => Camera;

export function islandCamera(
  field: HTMLElement,
  reduced: MediaQueryList,
  onView: (camera: Camera, screen: Screen) => void,
  pick: (point: Point, scale: number) => () => void,
) {
  const layer = field.querySelector<HTMLElement>(".island-world")!;
  let screen = { width: field.clientWidth, height: field.clientHeight };
  let camera = startCamera(screen);
  let destination = camera;
  let framing: Framing | undefined = startCamera;
  let flight = 0;
  const touches = new Map<number, Point>();
  let start: Point, anchor: Point;
  let tap: (() => void) | undefined;
  let dragged = false, span = 0, scale = camera.scale;

  function draw(next: Camera) {
    camera = constrain(screen, next);
    const { x, y, scale } = camera;
    const left = screen.width / 2 - x * scale, top = screen.height / 2 - y * scale;
    layer.style.transform = `translate3d(${left}px,${top}px,0) scale(${scale})`;
    onView(camera, screen);
  }

  function stop() {
    cancelAnimationFrame(flight);
    destination = camera;
  }

  function go(next: Camera | Framing, smooth = true) {
    stop();
    tap = undefined;
    framing = typeof next === "function" ? next : undefined;
    destination = constrain(screen, typeof next === "function" ? next(screen) : next);
    if (!smooth || reduced.matches) return draw(destination);
    const from = camera, time = performance.now();
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, now - time) / 350);
      if (t === 1) return draw(destination);
      const mix = (a: number, b: number) => b + (a - b) * (1 - t) ** 3;
      draw({ x: mix(from.x, destination.x), y: mix(from.y, destination.y), scale: mix(from.scale, destination.scale) });
      flight = requestAnimationFrame(tick);
    }
    flight = requestAnimationFrame(tick);
  }

  const fit = () => go(size => ({ ...center, scale: overview(size) }));
  const focus = (point: Point) => go(size => ({ ...point, scale: detail(size) }));
  function zoom(factor: number) {
    go({ ...destination, scale: destination.scale * factor });
  }

  function pair() {
    const [a, b] = touches.values();
    return b ? {
      point: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
    } : { point: a, distance: 0 };
  }

  // Starting or lifting a second finger must never activate an animal.
  function cancelGesture() {
    touches.clear();
    tap = undefined;
    delete field.dataset.dragging;
  }
  function outsideContact(e: PointerEvent) {
    // The second finger can land on a toolbar button, outside the field.
    if (touches.size && !field.contains(e.target as Node)) cancelGesture();
  }
  function resetAnchor() {
    const { point, distance } = pair();
    start = point;
    span = distance;
    scale = camera.scale;
    anchor = toWorld(screen, camera, point);
  }
  function down(e: PointerEvent) {
    if (e.button !== 0 || touches.size >= 2 || (!touches.size && !e.isPrimary)) return;
    stop();
    field.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    dragged = touches.size > 1;
    resetAnchor();
    // A moving animal may have left the contact point before a small hand lifts.
    tap = dragged ? undefined : pick(anchor, camera.scale);
  }
  function move(e: PointerEvent) {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const { point, distance } = pair();
    if (!dragged && Math.hypot(point.x - start.x, point.y - start.y) < (e.pointerType === "mouse" ? 6 : tapSlop)) return;
    dragged = true;
    field.dataset.dragging = "true";
    go(moveCamera(screen, anchor, point, span ? scale * distance / span : scale), false);
  }
  function up(e: PointerEvent) {
    if (!touches.has(e.pointerId)) return;
    if (e.type === "pointerup") move(e);
    touches.delete(e.pointerId);
    if (touches.size) return resetAnchor();
    delete field.dataset.dragging;
    if (!dragged && e.type === "pointerup") tap?.();
    tap = undefined;
  }
  function wheel(e: WheelEvent) {
    e.preventDefault();
    const point = { x: e.clientX, y: e.clientY };
    const delta = e.deltaY * (e.deltaMode ? 18 : 1);
    const factor = Math.exp(Math.max(-.55, Math.min(.55, -delta * .0025)));
    go(moveCamera(screen, toWorld(screen, camera, point), point, camera.scale * factor), false);
  }
  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.altKey || e.metaKey || (e.target instanceof Element && e.target.closest("dialog"))) return;
    const { x, y } = destination;
    const scale = destination.scale === overview(screen) ? detail(screen) : destination.scale;
    const step = 145 / scale;
    switch (e.key) {
      case "ArrowUp": go({ x, y: y - step, scale }); break;
      case "ArrowDown": go({ x, y: y + step, scale }); break;
      case "ArrowRight": go({ x: x + step, y, scale }); break;
      case "ArrowLeft": go({ x: x - step, y, scale }); break;
      case "+": case "=": zoom(1.5); break;
      case "-": zoom(1 / 1.5); break;
      case "Home": case "0": fit(); break;
      default: return;
    }
    e.preventDefault();
  }
  draw(camera);
  const resize = new ResizeObserver(() => {
    if (!field.clientWidth || !field.clientHeight) return;
    if (screen.width === field.clientWidth && screen.height === field.clientHeight) return;
    const wasFit = camera.scale === overview(screen);
    screen = { width: field.clientWidth, height: field.clientHeight };
    cancelGesture();
    // A wide view can clamp the camera far from the animal near a coast.
    // Recompute named views on rotation, but respect a manual pan or zoom.
    go(framing ?? (wasFit ? { ...center, scale: overview(screen) } : camera), false);
  });
  resize.observe(field);
  field.addEventListener("pointerdown", down);
  field.addEventListener("pointermove", move);
  field.addEventListener("pointerup", up);
  field.addEventListener("pointercancel", up);
  field.addEventListener("lostpointercapture", up);
  field.addEventListener("wheel", wheel, { passive: false });
  document.addEventListener("pointerdown", outsideContact, true);
  document.addEventListener("keydown", key);
  return {
    fit, focus, zoom, cancelGesture, frame: (target: Framing) => go(target),
    dispose() {
      stop();
      resize.disconnect();
      field.removeEventListener("pointerdown", down);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerup", up);
      field.removeEventListener("pointercancel", up);
      field.removeEventListener("lostpointercapture", up);
      field.removeEventListener("wheel", wheel);
      document.removeEventListener("pointerdown", outsideContact, true);
      document.removeEventListener("keydown", key);
    },
  };
}
