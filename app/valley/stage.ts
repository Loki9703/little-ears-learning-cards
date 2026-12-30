import type { AnimalSlug } from "../animalMotion";
import { choices, cubHit, cubStill, isCub, planCubTrip, sampleCubTrip, type CubAction } from "../zoo/cubs";
import { animalPlaylist, isTrick, playbook, type Action, type DuckGame } from "../zoo/playbook";
import { hitSpot, isPlayTrip, planNectar, planPlay, playStill, resizePlay, samplePlay, sceneSpots, type PropHit } from "../zoo/play";
import { hideDepth, hold, isPlayStep } from "../zoo/playPose";
import { drawPlay } from "../zoo/playEffects";
import { bindDuckPond } from "../zoo/ducks";
import { bindZooFigure } from "../zoo/figure";
import { birdCamera, zooCamera } from "../zoo/framing";
import { drawZooEffects } from "../zoo/effects";
import { planSheepJump } from "../zoo/sheep";
import { butterflyTarget, goosePlaylist, gooseStill, planGooseTrip, type GooseVisitor } from "../zoo/goose";
import { paintZoo } from "../zoo/landscape";
import { hitsTree, monkeyTree, planMonkeyTrip, sampleMonkeyTrip } from "../zoo/monkey";
import { isAnimal, inAirOrWater, sampleZooTrip, zooActs } from "../zoo/motion";
import curves from "../dinosaurCallEnvelopes.json";
import { dinosaurCallMouth, dinosaurMouths, dinosaurRigs, type DinosaurSlug } from "../dinosaurMotion";
import { createDinosaurRenderer, type ArtworkRig } from "../dinosaurRenderer";
import { drawEffects } from "./effects";
import { paintLandscape } from "./landscape";
import {
  clamp, destinationAt, entrance, nextStop, performances, planJourney, planTrip, project, sampleJourney, shoreline, valleyPose,
  type Destination, type Journey, type Position, type View,
} from "./motion";

export type StageOptions = { paused: boolean; catalog: boolean; playStage: "name" | "sound" | "lesson" | null };
type Player = { readonly current: HTMLAudioElement | null };
const maskSize = 192;
const center = { x: .5, depth: 1 };
const arms: Partial<Record<DinosaurSlug, ArtworkRig["accent"]>> = {
  iguanodon: { region: [.325, .65, .14, .21], pivot: [.37, .49] },
  therizinosaurus: { region: [.255, .634, .24, .235], pivot: [.39, .463] },
};

// The illustration includes transparent margins. Measure them once on load
// and keep the small alpha mask for touch hit testing, including head/tail gaps.
function silhouette(image: HTMLImageElement) {
  const probe = document.createElement("canvas");
  probe.width = probe.height = maskSize;
  const context = probe.getContext("2d")!;
  context.drawImage(image, 0, 0, maskSize, maskSize);
  const pixels = context.getImageData(0, 0, maskSize, maskSize).data;
  let x0 = maskSize, y0 = maskSize, x1 = 0, y1 = 0;
  for (let y = 0; y < maskSize; y++) {
    for (let x = 0; x < maskSize; x++) {
      if (pixels[(y * maskSize + x) * 4 + 3] <= 70) continue;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
  }
  const pad = (n: number) => .04 + .92 * n / maskSize;
  return { pixels, bounds: { left: pad(x0), top: pad(y0), right: pad(x1), bottom: pad(y1) } };
}

export function createValleyStage(root: HTMLElement, player: Player) {
  const get = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const layers = Array.from(root.querySelectorAll<HTMLCanvasElement>(".valley-plane"));
  const actor = get<HTMLButtonElement>(".valley-actor");
  const shadow = get(".valley-shadow");
  const target = get(".valley-target");
  const guide = root.querySelector<HTMLElement>(".zoo-guide");
  const landmarks = root.querySelector<HTMLCanvasElement>(".zoo-landmarks");
  const zoo = landmarks !== null;
  const parallax = zoo ? [1.9, 1.9, 4.4, 7.1] : [1.9, 4.4, 7.1];
  const top = get(".valley-header");
  const bottom = get(".valley-footer");
  const image = get<HTMLImageElement>(".valley-art");
  const canvas = get<HTMLCanvasElement>(".valley-canvas");
  const fx = get<HTMLCanvasElement>(".valley-effects");
  const brush = fx.getContext("2d")!;
  const props = root.querySelector<HTMLCanvasElement>(".zoo-props")?.getContext("2d");
  const dark = window.matchMedia("(prefers-color-scheme: dark)");
  let sky: "auto" | "day" | "night" = "auto";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let renderer: ReturnType<typeof createDinosaurRenderer> = null;
  let slug: DinosaurSlug | AnimalSlug;
  let figure: ReturnType<typeof bindZooFigure> | null = null;
  let pond: ReturnType<typeof bindDuckPond> | null = null;
  let nextAction: ReturnType<typeof animalPlaylist> | undefined;
  let spots: ReturnType<typeof sceneSpots> = [];
  let nextGooseAction = goosePlaylist();
  let butterfly: ReturnType<typeof butterflyTarget> = null;
  let airborne = false;
  let backgroundKey = "";
  let view: View;
  let position: Position;
  let journey: Journey | null = null;
  let options: StageOptions = { catalog: false, paused: false, playStage: null };
  let mask: ReturnType<typeof silhouette> | null = null;
  let dinoAngle = 0;
  let frame = 0, last = 0, clock = 0, elapsed = 0, rest = 0, turn = 0;
  let alive = true, dirty = false, loading = true;

  function paint() {
    const { width, height } = view;
    const habitat = isAnimal(slug) ? zooActs[slug].habitat : null;
    const shallows = slug === "spinosaurus" ? project(view, { x: .5, depth: 0 }, false) : undefined;
    const tree = slug === "monkey" ? monkeyTree(view) : undefined;
    const night = sky === "auto" ? dark.matches : sky === "night";
    const key = [width, height, night, habitat, shallows?.base, shallows?.size, tree?.branch, tree?.u, tree?.height,
      habitat === "garden" || isCub(slug) ? [view.ceiling, view.floor, slug] : "", window.devicePixelRatio].join("/");
    if (backgroundKey === key) return;
    backgroundKey = key;
    if (habitat) paintZoo(layers, view, night, habitat, tree);
    else paintLandscape(layers, width, height, night, shallows);
  }

  function resize() {
    const width = root.clientWidth, height = root.clientHeight;
    if (!height || !width) return;
    const ceiling = top.offsetTop + top.offsetHeight + 10;
    const pad = zoo ? Math.min(18, height * .018) : 0;
    const floor = Math.max(ceiling + 1, bottom.offsetTop - 16 - pad);
    view = { width, height, ceiling, floor, camera: view?.camera,
      bounds: figure?.bounds ?? mask?.bounds ?? { left: .04, right: .96, top: .04, bottom: .96 } };
    pond?.resize(view);
    if (isPlayTrip(journey) && isAnimal(slug) && slug !== "goose") {
      const resized = resizePlay(slug, view, journey, elapsed);
      journey = resized.trip;
      elapsed = resized.time;
    }
    if (slug) paint();
    const dpr = Math.min(2, window.devicePixelRatio, 1750 / Math.max(width, height));
    fx.width = Math.round(width * dpr);
    fx.height = Math.round(height * dpr);
    brush.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (props) {
      props.canvas.width = fx.width;
      props.canvas.height = fx.height;
      props.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const pixels = Math.max(1, Math.round(Math.min(1100, Math.min(width, floor - ceiling) * window.devicePixelRatio * 1.45)));
    if (canvas && canvas.width !== pixels) canvas.width = canvas.height = pixels;
    if (slug) draw();
  }

  function sampleAt(trip: Journey, at: number) {
    return isAnimal(slug) ? sampleZooTrip(slug, trip, at) : sampleJourney(slug, trip, at);
  }

  function locateProp(spot?: {x:number; y:number; radius:number}) {
    if (!guide) return;
    guide.hidden = !spot || !!options.playStage || !!(journey && !journey.auto);
    if (guide.hidden || !spot) return;
    const size = clamp(spot.radius * 2.55, 54, 138);
    guide.style.width = guide.style.height = size + "px";
    guide.style.transform = "translate(" + (spot.x-size/2) + "px," + (spot.y-size/2) + "px)";
  }

  function draw() {
    const sound = options.playStage === "sound" ? player.current?.currentTime ?? 0 : undefined;
    const time = reduced.matches ? 0 : clock;
    if (dirty) brush.clearRect(0, 0, view.width, view.height);
    dirty = false;
    props?.clearRect(0, 0, view.width, view.height);
    butterfly = null;
    if (pond) {
      pond.draw(brush, time, sound, props ?? brush);
      locateProp(pond.flock.lotus);
      dirty = true;
      const tap = pond.flock.target;
      if (tap) target.style.transform = `translate(${tap.x}px,${tap.y}px) translate(-50%,-50%)`;
      target.style.opacity = String(tap?.opacity ?? 0);
      return;
    }
    const step = isPlayTrip(journey) && isAnimal(slug) && slug !== "goose" ? samplePlay(slug, view, journey, elapsed)
      : slug === "monkey" ? sampleMonkeyTrip(zooActs.monkey, view, position, journey, elapsed)
      : isCub(slug) ? sampleCubTrip(view, zooActs[slug], position, journey, elapsed)
      : journey ? sampleAt(journey, elapsed) : null;
    if (step) position = step.point;
    const flying = airborne;
    const box = project(view, position, flying);
    if (slug === "butterfly" && isPlayStep(step) && step.trick === "fold") {
      // Only folded wings can reach the edge blossoms without clipping.
      const flower = sceneSpots(slug, view)[step.index];
      const slide = (flower.x - box.cx) * hold(step.t, .1, .35, .73, .96);
      box.cx += slide;
      box.left += slide;
    }
    const { size, bodyWidth, bodyHeight, cx, base } = box;
    const { width, height, ceiling, bounds } = view;
    let angle = 0, lift = 0, sole = cx, facing = 1;
    const rise = (amount: number) => clamp(amount * size, flying ? -6 : 0, Math.max(0, box.top - ceiling + 4));

    if (isAnimal(slug)) {
      if (!figure) return;
      const sample = figure.draw(time, step, position, sound);
      angle = sample.angle;
      lift = rise(sample.lift);
      if (sample.pose.goose?.visitor) {
        butterfly = butterflyTarget(sample.pose.goose.visitor, cx, base - lift, size, sample.mirror);
      }
      if (!isPlayStep(step)) {
        const layer = (slug === "frog" || slug === "sheep") && props ? props : brush;
        dirty = drawZooEffects(layer, slug, step, box, view, journey, sample, lift, time);
      }
      if (props && slug !== "goose") {
        spots = drawPlay(props, brush, slug, view, box, step, journey, sample, lift, time);
        locateProp(spots[0]);
        dirty = true;
      }
    } else {
      const rig = dinosaurRigs[slug];
      const mouth = sound == null ? undefined : dinosaurCallMouth(curves[slug], sound);
      const sample = valleyPose(slug, time, step, mouth);
      const mirror = position.direction === (rig.facing ?? -1) ? 1 : -1;
      angle = sample.tilt * mirror;
      dinoAngle = angle;
      lift = rise(sample.lift);
      facing = mirror;
      sole += flying ? 0 : mirror * (rig.feet[0] + rig.feet[2] - bounds.left - bounds.right) * .5 * size;
      renderer?.draw(sample.pose);
      dirty = !!step && (!!step.action || !!step.walking);
      if (step && dirty) {
        const obstacle = slug === "deinonychus" && journey?.kind === "perform" && step.action
          ? project(view, sampleJourney(slug, journey, (journey.setup?.duration ?? 0) + performances[slug].seconds * .505).point, false)
          : undefined;
        drawEffects(brush, slug, step, box, bounds, { mirror, angle, lift }, sample.pose, obstacle);
      }
    }

    actor.style.width = bodyWidth + "px";
    actor.style.height = bodyHeight + "px";
    const play = isPlayStep(step) ? step : null;
    const sink = play ? hideDepth(play) * size : 0;
    const roll = play?.trick === "tumble";
    const lie = play?.trick === "yawn" ? 1 - .22 * Math.sin(Math.PI * play.t) : 1;
    if (roll) angle += Math.PI * 2 * position.direction * clamp((play.t - .12) / .76);
    actor.style.transformOrigin = roll ? "50% 50%" : "";
    actor.style.clipPath = sink > 0 ? `inset(-50% -50% ${sink}px)` : "";
    actor.style.transform = `translate3d(${box.left}px,${box.top - lift + sink}px,0) rotate(${angle}rad) scale(${facing},${lie})`;
    actor.style.setProperty("--art-size", size + "px");
    actor.style.setProperty("--art-x", -bounds.left * size + "px");
    actor.style.setProperty("--art-y", -bounds.top * size + "px");

    const shore = height * (shoreline(width, height) + .06);
    const ground = flying ? shore + (view.floor - shore) * position.depth : base - .006 * size;
    const shadowScale = slug === "sheep" ? 1 - 1.2 * lift / size : 1;
    shadow.style.width = bodyWidth * (flying ? .54 : .78) * shadowScale + "px";
    shadow.style.height = Math.max(12, bodyWidth * .094) + "px";
    shadow.style.opacity = String(slug === "fish" || slug === "bird" ? 0 : flying ? .14 + .21 * position.depth : .54 - lift / size);
    shadow.style.transform = `translate(${sole}px,${ground}px) translate(-50%,-50%)`;
    const drift = reduced.matches ? 0 : cx / width - .5;
    // Keep branches and flower heads aligned with the animals touching them.
    const fixedField = isCub(slug) || slug === "monkey" || (isAnimal(slug) && zooActs[slug].habitat === "garden");
    layers.forEach((layer, i) => {
      const fixed = (i === 2 && fixedField) || (i === 1 && slug === "spinosaurus");
      layer.style.transform = fixed ? "" : `translateX(${-drift * parallax[i]}%)`;
    });
    // Dim bright landmarks only when the animal approaches them.
    if (landmarks) {
      const side = Math.abs(cx / width - .5);
      landmarks.style.opacity = slug === "bird" ? "1" : String(clamp((.26 - side) / .12 + position.depth));
    }
    if (journey?.kind === "walk" && !journey.auto && step) {
      const dest = project(view, journey.to, flying);
      target.style.transform = `translate(${dest.cx}px,${dest.base - (flying ? dest.bodyHeight / 2 : 0)}px) translate(-50%,-50%)`;
      target.style.opacity = String(1 - step.progress);
    } else target.style.opacity = "0";
  }

  function begin(kind: Journey["kind"], destination: Destination, auto = false) {
    if (slug === "sheep" && kind === "perform") {
      const jump = planSheepJump(zooActs.sheep, view, position, auto);
      return start(jump, jump.runIn.duration + zooActs.sheep.seconds * .5);
    }
    const cub = isCub(slug) ? planCubTrip(slug, zooActs[slug], view, position, kind, destination, auto) : null;
    const trip = cub ?? (slug === "monkey" ? planMonkeyTrip(zooActs.monkey, view, position, kind, destination, auto)
      : isAnimal(slug) ? planTrip(zooActs[slug], airborne, view, position, kind, destination, auto)
      : planJourney(slug, view, position, kind, destination, auto));
    const setup = trip.setup?.duration ?? 0;
    const moment = slug === "frog" ? .64 : slug === "bee" ? .76 : .49;
    start(trip, cub ? cubStill(cub) : setup + (trip.duration - setup) * moment);
  }

  function playGoose(input: "tap" | "auto" | "spread" | "butterfly", visitor?: GooseVisitor) {
    if (slug !== "goose") return;
    const action = nextGooseAction(input);
    if (action === "spread") return begin("perform", center, input === "auto");
    const trip = planGooseTrip(position, action, input === "auto", visitor);
    start(trip, gooseStill(trip));
  }

  function playAnimal(input: Action | "tap" | "auto", hit?: PropHit) {
    if (!isAnimal(slug) || slug === "goose" || !nextAction) return;
    const auto = input === "auto";
    if (slug === "bee" && hit && hit.index > 0) {
      nextAction("main");
      const trip = planNectar(view, position, hit.index === 1 ? -1 : 1);
      return start(trip, trip.duration * .76);
    }
    const action = nextAction(hit ? playbook[slug].response : input);
    if (pond) {
      pond.flock.perform(reduced.matches, action as DuckGame);
      draw();
      schedule();
    } else if (isCub(slug)) {
      const visit = action === playbook[slug].response ? sceneSpots(slug, view)[hit?.index ?? 0].stop : undefined;
      const trip = planCubTrip(slug, zooActs[slug], view, position, "perform", center, auto, action as CubAction, visit);
      start(trip, cubStill(trip));
    } else if (isTrick(action)) {
      const index = hit?.index ?? (slug === "butterfly" && position.x < .5 ? 1 : 0);
      const trip = planPlay(slug, view, position, action, auto, index);
      if (action === "fetch" && spots[0]) {
        trip.ballOrigin = { x: spots[0].x / view.width, y: spots[0].y / view.height };
      }
      start(trip, playStill(trip));
    } else begin("perform", center, auto);
  }

  function start(trip: Journey, still: number) {
    journey = trip;
    elapsed = 0;
    rest = 0;
    if (reduced.matches && trip.kind === "perform" && (slug !== "monkey" || isPlayTrip(trip))) {
      // A deliberate press shows a still from the gesture without starting a loop.
      elapsed = still;
    } else if (reduced.matches) {
      position = journey.to;
      journey = null;
    }
    draw();
    schedule();
  }

  // One clock owns movement. User input replaces the current trip immediately.
  // The browser's audio clock remains the sole source of timing for lip sync.
  function animate(now: number) {
    frame = 0;
    if (!alive || options.catalog || document.hidden || loading) return;
    const active = (zoo && airborne) || pond?.flock.active || journey || options.playStage;
    const interval = active ? (zoo ? 1000 / 60 - 1 : 30) : 64;
    if (last && now - last < interval) { schedule(); return; }
    const delta = last ? Math.min((now - last) / 1000, .1) : 0;
    last = now;
    clock += delta;
    if (pond) {
      pond.flock.advance(delta, !options.paused && !options.playStage);
    } else if (journey) {
      if (!journey.auto || !options.paused) elapsed += delta;
      if (elapsed >= journey.duration) {
        position = journey.to;
        journey = null;
        rest = 0;
      }
    } else if (!options.paused && !options.playStage && !reduced.matches) {
      rest += delta;
      const pause = slug === "bird" ? (turn ? .85 : 1.6) : figure ? (turn ? 3.6 : 5.5) : (turn ? 2.8 : 3.6);
      if (rest > pause) {
        if (turn % 2) begin("walk", nextStop(position, Math.floor(turn / 2), Math.random()), true);
        else if (slug === "goose") playGoose("auto");
        else if (isAnimal(slug)) playAnimal("auto");
        else begin("perform", center, true);
        turn++;
      }
    }
    draw();
    schedule();
  }

  function schedule() {
    if (frame || !alive || document.hidden || options.catalog || loading || reduced.matches) return;
    if (pond?.flock.active || (journey && !journey.auto) || options.playStage || !options.paused) frame = requestAnimationFrame(animate);
  }

  function resetClock() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    rest = 0;
    if (reduced.matches && journey && (journey.auto || journey.kind !== "perform")) {
      position = journey.to;
      journey = null;
    }
    if (slug) draw();
    schedule();
  }

  function initRenderer() {
    if (!alive || !slug || isAnimal(slug) || !image.complete || !image.naturalWidth) return;
    renderer?.destroy();
    const rig = { ...dinosaurRigs[slug], accent: arms[slug] };
    renderer = createDinosaurRenderer(canvas, image, rig, dinosaurMouths[slug]);
    mask = silhouette(image);
    view.bounds = mask.bounds;
    if (slug === "spinosaurus") paint();
    loading = false;
    draw();
    actor.classList.toggle("is-rendered", !!renderer);
    actor.classList.add("is-loaded");
    resetClock();
  }

  function lost(event: Event) {
    event.preventDefault();
    renderer = null;
    actor.classList.remove("is-rendered");
  }

  function select(next: DinosaurSlug | AnimalSlug) {
    locateProp();
    renderer?.destroy();
    renderer = null;
    slug = next;
    spots = [];
    nextAction = isAnimal(slug) && slug !== "goose" ? animalPlaylist(slug) : undefined;
    actor.style.clipPath = actor.style.transformOrigin = "";
    if (slug === "goose") nextGooseAction = goosePlaylist();
    view.camera = slug === "bird" ? birdCamera : zoo ? zooCamera : undefined;
    loading = true;
    actor.classList.remove("is-rendered", "is-loaded");
    mask = null;
    pond = null;
    figure = null;
    journey = null;
    airborne = isAnimal(slug) ? inAirOrWater(slug) : dinosaurRigs[slug].kind === "winged";
    position = { ...entrance, direction: isAnimal(slug) ? -1 : dinosaurRigs[slug].facing ?? -1 };
    turn = clock = 0;
    if (slug === "duck") {
      pond = bindDuckPond(root, view);
      for (const layer of layers) layer.style.transform = "";
      if (landmarks) landmarks.style.opacity = "1";
      loading = false;
    } else if (isAnimal(slug)) {
      figure = bindZooFigure(actor.querySelector("svg")!, slug);
      view.bounds = figure.bounds;
      loading = false;
      actor.classList.add("is-loaded");
    } else {
      image.onload = initRenderer;
      image.src = "/illustrations/dinosaurs/" + slug + ".webp";
    }
    paint();
    resetClock();
  }

  // The SVG uses visiblePainted, so gaps in the pose stay walkable. Sample
  // just outside a tap for narrow tails and feet, after checking landmarks.
  function paintedAnimal(x: number, y: number) {
    return !!document.elementFromPoint(x, y)?.closest(".zoo-figure");
  }

  function hit(clientX: number, clientY: number) {
    if (isAnimal(slug)) {
      const r = root.getBoundingClientRect();
      const x = clientX - r.left, y = clientY - r.top;
      if (butterfly && Math.hypot(x - butterfly.x, y - butterfly.y) <= butterfly.radius) return butterfly.visitor;
      if (paintedAnimal(clientX, clientY)) return true;
      if (slug !== "goose") {
        if (pond?.hit(x, y)) return { index: 0 };
        const spot = hitSpot(spots, x, y);
        if (spot) return spot;
      }
      if (isCub(slug) && cubHit(slug, view, x, y)) return false;
      if (slug === "monkey" && hitsTree(view, x, y)) return false;
      return [-12, 0, 12].some(dx => [-12, 0, 12].some(dy =>
        (dx || dy) && paintedAnimal(clientX + dx, clientY + dy)));
    }
    if (!mask) return false;
    const rect = actor.getBoundingClientRect();
    const { left, right, top, bottom } = mask.bounds;
    // Undo the body's tilt before checking the silhouette. The centre of
    // the rotated bounding box still coincides with the artwork's centre.
    const dx = clientX - rect.left - rect.width / 2, dy = clientY - rect.top - rect.height / 2;
    const { size, bodyWidth, bodyHeight } = project(view, position, airborne);
    const cos = Math.cos(dinoAngle), sin = Math.sin(dinoAngle);
    const u = .5 + (cos * dx + sin * dy) / bodyWidth, v = .5 + (cos * dy - sin * dx) / bodyHeight;
    const reversed = position.direction !== (dinosaurRigs[slug].facing ?? -1);
    const col = Math.floor((left + (right - left) * (reversed ? 1 - u : u) - .04) * maskSize / .92);
    const row = Math.floor((top + (bottom - top) * v - .04) * maskSize / .92);
    const pad = Math.ceil(13 * maskSize / (.92 * size));
    for (let y = Math.max(0, row - pad); y <= Math.min(maskSize - 1, row + pad); y++) {
      for (let x = Math.max(0, col - pad); x <= Math.min(maskSize - 1, col + pad); x++) {
        if (mask.pixels[(y * maskSize + x) * 4 + 3] > 45) return true;
      }
    }
    return false;
  }

  const observer = new ResizeObserver(resize);
  [root, top, bottom].forEach(el => observer.observe(el));
  dark.addEventListener("change", resize);
  reduced.addEventListener("change", resetClock);
  canvas?.addEventListener("webglcontextlost", lost);
  canvas?.addEventListener("webglcontextrestored", initRenderer);
  document.addEventListener("visibilitychange", resetClock);
  resize();

  return {
    select, hit,
    setSky(value: typeof sky) {
      sky = value;
      if (slug) paint();
    },
    landmark(clientX: number, clientY: number) {
      const rect = root.getBoundingClientRect();
      const x = clientX - rect.left, y = clientY - rect.top;
      return isCub(slug) ? !!cubHit(slug, view, x, y) : slug === "monkey" && hitsTree(view, x, y);
    },
    options(next: StageOptions) {
      if (next.catalog || (next.paused && !options.paused)) pond?.flock.pause();
      options = next;
      // Keep the current pose when opening the catalogue or pausing a roaming
      // jump. Manual destinations can still replace the suspended trip.
      resetClock();
    },
    walk(clientX: number, clientY: number) {
      const r = root.getBoundingClientRect();
      if (isCub(slug)) {
        const gesture = cubHit(slug, view, clientX - r.left, clientY - r.top);
        if (gesture) return playAnimal(gesture);
      }
      if (slug === "monkey" && hitsTree(view, clientX - r.left, clientY - r.top)) {
        return playAnimal("main");
      }
      if (pond) {
        pond.flock.swimTo(clientX - r.left, clientY - r.top, reduced.matches);
        draw();
        schedule();
        return;
      }
      const flying = airborne;
      begin("walk", destinationAt(view, (clientX - r.left) / r.width, (clientY - r.top) / r.height, flying));
    },
    call(point?: { x: number; y: number }) {
      if (!pond) return begin("call", center);
      const { flock } = pond;
      if (point) {
        const r = root.getBoundingClientRect();
        flock.join(point.x - r.left, point.y - r.top, reduced.matches);
      } else flock.swimTo(view.width / 2, view.floor - flock.size * .32, reduced.matches);
      draw();
      schedule();
    },
    tapAnimal(hit?: PropHit) {
      playAnimal("tap", hit);
    },
    tapGoose(visitor?: GooseVisitor) {
      // The bird or the butterfly may have moved since pointerdown.
      if (visitor) playGoose("butterfly", butterfly?.visitor ?? visitor);
      else playGoose("tap");
    },
    perform(gesture?: CubAction | "dive") {
      if (slug === "goose") return playGoose("spread");
      if (!isAnimal(slug)) return begin("perform", center);
      playAnimal(gesture ?? (isCub(slug) ? choices[slug][0] : pond ? "splash" : "main"));
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      dark.removeEventListener("change", resize);
      reduced.removeEventListener("change", resetClock);
      canvas?.removeEventListener("webglcontextlost", lost);
      canvas?.removeEventListener("webglcontextrestored", initRenderer);
      document.removeEventListener("visibilitychange", resetClock);
      if (image) image.onload = null;
      renderer?.destroy();
    },
  };
}
