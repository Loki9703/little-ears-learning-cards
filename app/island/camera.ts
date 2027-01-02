import { tapSlop } from "../play/touch";
import { island } from "./scenery";
import {
  constrain, detail, moveCamera, overview, startCamera, toWorld,
  type Camera, type Point, type Screen,
} from "./world";

const center = { x: island.width / 2, y: island.height / 2 };
const islandViews = { center, overview, detail, startCamera, constrain, moveCamera };
type Framing = (screen: Screen) => Camera;
export type MapPress = (() => void) & {
  paint?: (point: Point) => void;
  drawOnSwipe?: boolean;
  onPaintEnd?: () => void;
};

// Both parks use the same touch anchors, cancellation and rotation handling.
// Each supplies its own map extents and named views.
export function createMapCamera(
  field: HTMLElement,
  reduced: MediaQueryList,
  onView: (camera: Camera, screen: Screen, settled: boolean) => void,
  pick: (point: Point, scale: number, target: EventTarget | null) => MapPress,
  views: typeof islandViews = islandViews,
  onManual?: () => void,
) {
  const { center, overview, detail, startCamera, constrain, moveCamera } = views;
  const layer = field.querySelector<HTMLElement>(".island-world, [data-map-layer]")!;
  const ring = field.querySelector<HTMLElement>(".island-hold");
  let screen = { width: field.clientWidth, height: field.clientHeight };
  let camera = startCamera(screen);
  let destination = camera;
  let framing: Framing | undefined = startCamera;
  let flight = 0;
  let locked = false;
  const touches = new Map<number, Point>();
  let start: Point, anchor: Point;
  let tap: MapPress | undefined;
  let brush: MapPress | undefined;
  let hold: ReturnType<typeof setTimeout> | undefined;
  let dragged = false, span = 0, scale = camera.scale;

  function draw(next: Camera, settled = true) {
    camera = constrain(screen, next);
    const { x, y, scale } = camera;
    const left = screen.width / 2 - x * scale, top = screen.height / 2 - y * scale;
    layer.style.transform = `translate3d(${left}px,${top}px,0) scale(${scale})`;
    onView(camera, screen, settled);
  }

  function stop(settle = false) {
    const moving = flight !== 0;
    cancelAnimationFrame(flight);
    flight = 0;
    destination = camera;
    if (moving && settle) {
      // A tap during a flight adopts the visible view. Otherwise the previous
      // area's label and hints linger until the next pan or rotation.
      framing = undefined;
      onView(camera, screen, true);
    }
  }

  function go(next: Camera | Framing, smooth = true) {
    stop();
    endStroke();
    tap = undefined;
    framing = typeof next === "function" ? next : undefined;
    destination = constrain(screen, typeof next === "function" ? next(screen) : next);
    if (!smooth || reduced.matches) return draw(destination);
    const from = camera, time = performance.now();
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, now - time) / 350);
      if (t === 1) {
        flight = 0;
        return draw(destination);
      }
      const mix = (a: number, b: number) => b + (a - b) * (1 - t) ** 3;
      draw({ x: mix(from.x, destination.x), y: mix(from.y, destination.y), scale: mix(from.scale, destination.scale) }, false);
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

  function endStroke() {
    clearTimeout(hold);
    if (ring) ring.hidden = true;
    brush = undefined;
    delete field.dataset.painting;
  }
  // Starting or lifting a second finger must never activate an animal.
  function cancelGesture() {
    endStroke();
    touches.clear();
    tap = undefined;
    delete field.dataset.dragging;
    delete field.dataset.pressing;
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
    if (!locked) stop(true);
    endStroke();
    field.setPointerCapture(e.pointerId);
    field.dataset.pressing = "true";
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    dragged = touches.size > 1;
    resetAnchor();
    // A moving animal may have left the contact point before a small hand lifts.
    tap = dragged ? undefined : pick(anchor, camera.scale, e.target);
    // Outside the drawing page only a deliberate hold starts a brush.
    if (tap?.paint && ring) {
      ring.style.left = e.clientX + "px";
      ring.style.top = e.clientY + "px";
      ring.hidden = false;
      hold = setTimeout(() => {
        if (!tap?.paint || dragged || locked || touches.size !== 1) return;
        brush = tap;
        tap = undefined;
        field.dataset.painting = "true";
        brush.paint!(anchor);
      }, 460);
    }
  }
  function move(e: PointerEvent) {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const { point, distance } = pair();
    if (brush) return brush.paint?.(toWorld(screen, camera, point));
    if (!dragged && Math.hypot(point.x - start.x, point.y - start.y) < (e.pointerType === "mouse" ? 6 : tapSlop)) return;
    if (tap?.drawOnSwipe && tap.paint && !span && !locked) {
      clearTimeout(hold);
      if (ring) ring.hidden = true;
      brush = tap;
      tap = undefined;
      field.dataset.painting = "true";
      brush.paint!(anchor);
      return brush.paint!(toWorld(screen, camera, point));
    }
    dragged = true;
    if (locked) return;
    if (!field.dataset.dragging) onManual?.();
    field.dataset.dragging = "true";
    go(moveCamera(screen, anchor, point, span ? scale * distance / span : scale), false);
  }
  function up(e: PointerEvent) {
    if (!touches.has(e.pointerId)) return;
    if (e.type === "pointerup") move(e);
    const complete = e.type === "pointerup" && brush?.onPaintEnd;
    endStroke();
    touches.delete(e.pointerId);
    if (touches.size) return resetAnchor();
    delete field.dataset.dragging;
    delete field.dataset.pressing;
    if (!dragged && e.type === "pointerup") tap?.();
    tap = undefined;
    if (complete) complete();
  }
  function wheel(e: WheelEvent) {
    e.preventDefault();
    if (locked) return;
    onManual?.();
    const point = { x: e.clientX, y: e.clientY };
    const delta = e.deltaY * (e.deltaMode ? 18 : 1);
    const factor = Math.exp(Math.max(-.55, Math.min(.55, -delta * .0025)));
    go(moveCamera(screen, toWorld(screen, camera, point), point, camera.scale * factor), false);
  }
  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || (e.target instanceof Element && e.target.closest("dialog[open]"))) return;
    if (locked) {
      if (e.key.startsWith("Arrow") && !field.inert) e.preventDefault();
      return;
    }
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
    onManual?.();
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
  const menu = (e: Event) => e.preventDefault();
  field.addEventListener("contextmenu", menu);
  field.addEventListener("wheel", wheel, { passive: false });
  document.addEventListener("pointerdown", outsideContact, true);
  document.addEventListener("keydown", key);
  document.defaultView?.addEventListener("blur", cancelGesture);
  return {
    fit, focus, zoom, cancelGesture, frame: (target: Framing) => go(target),
    centerOn(point: Point) { go({ x:point.x, y:point.y, scale:camera.scale }); },
    get flying() { return !!flight; },
    // A manual pan, zoom, or a new destination replaces the framing. Never
    // pull the map back to a moving target after a child takes over.
    follow(target: Framing) {
      if (framing !== target || touches.size || locked || flight) return;
      destination = target(screen);
      draw(destination, false);
    },
    lock(value: boolean) {
      if (locked !== value) cancelGesture();
      locked = value;
    },
    currentFrame() {
      const saved = camera;
      return framing ?? (() => saved);
    },
    dispose() {
      cancelGesture();
      stop();
      resize.disconnect();
      field.removeEventListener("pointerdown", down);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerup", up);
      field.removeEventListener("pointercancel", up);
      field.removeEventListener("lostpointercapture", up);
      field.removeEventListener("contextmenu", menu);
      field.removeEventListener("wheel", wheel);
      document.removeEventListener("pointerdown", outsideContact, true);
      document.removeEventListener("keydown", key);
      document.defaultView?.removeEventListener("blur", cancelGesture);
    },
  };
}

export { createMapCamera as islandCamera };
