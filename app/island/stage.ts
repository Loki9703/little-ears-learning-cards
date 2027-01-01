import type { AnimalSlug } from "../animalMotion";
import type { Cue } from "../play/games";
import type { Settings } from "../play/useFamily";
import { bindZooFigure } from "../zoo/figure";
import { zooActs } from "../zoo/motion";
import type { Journey, Step } from "../valley/motion";
import { islandCamera, type MapPress } from "./camera";
import { deliveryStep, dress, inReach, stillTime, type Parcel } from "./delivery";
import { bubblePool, discoveryCue, discoveryLabel, flowerPath, isActivity, sceneCamera, type Discovery } from "./discovery";
import { ducklings, islandEffects, type IslandLight } from "./effects";
import { lamp } from "./lights";
import {
  bridgeTo, hitToy, narration, nextActivity, places, regionAt, regionCamera, regions, toys,
  type Activity, type Region, type Toy,
} from "./places";
import { postCamera, type Stop } from "./post";
import { courtCamera, type Court, type Player } from "./relay";
import { riverSurface } from "./river";
import { pads, paintIsland, riverX } from "./scenery";
import { onShore, paperCamera, shoreFocus, shoreHit } from "./shore";
import {
  applePose, ballPose, bedtime, greeting, linked, scripts, startStory, storyCaption, storyFoot, storyStep, surprises,
  type Story, type StoryId,
} from "./stories";
import { brushStroke, createWonders } from "./wonders";
import { createTouchAudio } from "./touchAudio";
import { chestSize, chests, landmark, type Clue, type Hunt } from "./treasure";
import {
  animalCamera, homes, initialPosition, islandStep, locate, overview, planRoam, toWorld, verticalAtlas, zoomLimit,
  type Camera, type Point, type Screen,
} from "./world";

type Options = Pick<Settings, "sky" | "weather" | "baby"> & {
  paused: boolean;
  dialog: boolean;
  speaking: boolean;
  audible: boolean;
  onPick: (index: number, replay: boolean) => void;
  onClear: () => void;
  onNarrate: (cue: Cue) => void;
  onDiscover: (id: Discovery) => void;
  court: Court | null;
  onLight: (area: Region) => void;
  hunt: Hunt | null;
  onSeek: (region: Region) => void;
  onEncounter: (clue: Clue, origin: Point) => void;
  address: Stop | null;
  onReceived: () => void;
  onAssist: () => void;
  train: "boarding" | "riding" | null;
  crew: AnimalSlug[];
  onBoard: (slug: AnimalSlug) => void;
  soundTime: () => number | undefined;
};
type Display = {
  overview: (fit: boolean) => void;
  region: (value: Region) => void;
  prompt: (id: Discovery, text: string, drawing: boolean) => void;
};

function resident(button: HTMLButtonElement, index: number) {
  const slug = button.dataset.resident as AnimalSlug;
  const { size } = homes[slug];
  const svg = button.querySelector("svg")!;
  const figure = bindZooFigure(svg, slug);
  const art = slug === "fish" ? svg : button.querySelector<HTMLElement>(".island-art")!;
  const bottom = figure.bounds.bottom;
  const swims = slug === "duck" || slug === "goose" || slug === "fish";
  const flies = slug === "bee" || slug === "butterfly" || slug === "bird";
  const position = initialPosition(slug);
  button.style.width = button.style.height = size + "px";
  button.style.setProperty("--feet", bottom * 100 + "%");
  return {
    index, slug, size, bottom, button, art, figure, position,
    received: false, decoration: button.querySelector<HTMLElement>(".post-worn"),
    center: locate(slug, position), trip: null as Journey | null,
    time: 0, elapsed: 0, action: 0, wait: .2 + (index * 1.61) % (swims || flies ? 2 : 9),
    rest: swims || flies ? .65 : 4.2 + index % 6,
    visible: true, shown: false, riding: false, asleep: false, returning: false, automatic: false, turns: 0,
    mouth: 0, accent: 0, facing: 1, headLift: 0, wakeUntil: 0,
  };
}
type Resident = ReturnType<typeof resident>;

function responding(a: Resident) {
  return (a.action > 0 && !a.automatic) || (a.trip !== null && !a.trip.auto);
}

function advance(animal: Resident, dt: number, paused: boolean, night: boolean): Step | null {
  const bed = bedtime[animal.slug];
  if (!night && animal.asleep) {
    animal.asleep = false;
    animal.wait = .5 + animal.index % 5;
  }
  if (animal.asleep) return null;
  if (night && bed && !paused && animal.time >= animal.wakeUntil && !animal.returning && !responding(animal)) {
    animal.trip = planRoam(animal.slug, animal.position, bed);
    animal.trip.auto = true;
    animal.action = animal.elapsed = 0;
    animal.returning = true;
  }
  if (animal.action > 0) {
    const t = Math.min(1, animal.action + dt / Math.min(3.2, zooActs[animal.slug].seconds));
    animal.action = t === 1 ? 0 : t;
    return greeting(animal.slug, animal.position, t);
  }
  if (!animal.trip && !paused && (animal.wait -= dt) <= 0) {
    // Alternate roaming with feeding, play and rest at different times.
    if (animal.slug !== "frog" && (animal.turns++ + animal.index) % 3 === 2) {
      animal.automatic = true;
      animal.action = .001;
      animal.wait = animal.rest + Math.random() * 3;
      return null;
    }
    animal.trip = planRoam(animal.slug, animal.position);
    animal.elapsed = 0;
  }
  if (!animal.trip) return null;
  if (!paused || !animal.trip.auto) animal.elapsed += dt;
  const step = islandStep(animal.slug, animal.trip, animal.elapsed);
  animal.position = step.point;
  if (step.progress === 1) {
    animal.trip = null;
    animal.wait = animal.rest;
    animal.asleep = night && animal.returning;
    animal.returning = false;
  }
  return step;
}

export function createIsland(field: HTMLElement, display: Display) {
  const water = paintIsland(field.querySelector("canvas")!);
  const wonders = createWonders(water);
  const sounds = createTouchAudio();
  const voice = field.parentElement!.querySelector("audio")!;
  const drawRiver = riverSurface(field.querySelector<HTMLCanvasElement>(".island-river")!);
  const animals = Array.from(field.querySelectorAll<HTMLButtonElement>("[data-resident]"), resident);
  const cast = new Map(animals.map(a => [a.slug, a]));
  const props = new Map(Array.from(field.querySelectorAll<HTMLButtonElement>("[data-toy]"),
    btn => [btn.dataset.toy as Toy, btn] as const));
  const drawEffects = islandEffects(field.querySelector<HTMLCanvasElement>(".island-effects")!, cast, wonders);
  let plus = field.parentElement!.querySelector<HTMLButtonElement>(".island-zoom button");
  let startButton: HTMLElement | null = null;
  let regionButton: HTMLElement | null = null;
  let chestButton: HTMLElement | null = null;
  let lampButton: HTMLElement | null = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const light: IslandLight = { night: false, weather: "clear", rainbow: 0 };
  let options: Options;
  let selected: Resident | undefined;
  let guide: HTMLElement | undefined;
  let view: Camera, screen: Screen;
  let fit: boolean | undefined;
  let area: Region = "pond";
  let story: Story | null = null;
  let follow: ((size: Screen) => Camera) | undefined;
  const lastPlayed: Partial<Record<Region, Activity>> = {};
  let demo: "trail" | "bubbles" | undefined;
  let drawing = false;
  let prompt: Discovery = "lotus", caption = toys.lotus.label;
  let parcel: Parcel | null = null;
  let saved: { frame: (size: Screen) => Camera; area: Region } | undefined;
  let platform: typeof saved;
  let frame = 0, last = 0, clock = 0, quiet = 0, surpriseAt = 16, visits = 0, cycle = 0;
  let previous: StoryId | undefined;

  function updatePrompt() {
    const active = story && !story.auto && !reduced.matches && !selected ? story : null;
    const id = demo ?? active?.id ?? nextActivity(area, lastPlayed[area]);
    let text = active ? storyCaption(active) : discoveryLabel(id);
    if (demo === "trail") {
      if (light.weather === "snow" && wonders.snowman) text = "雪人挥挥手";
      else if (light.night && wonders.firefly && wonders.lights < 3)
        text = "点萤火虫" + (wonders.lights ? " " + wonders.lights + "/3" : "");
      else text = light.night || light.weather === "snow" ? "再画一次" : "划一划";
    }
    if (demo === "bubbles") {
      if (wonders.popped >= 3 || !wonders.bubble) text = "再吹一串";
      else if (wonders.popped) text += " " + wonders.popped + "/3";
    }
    if (prompt !== id || caption !== text || drawing !== (demo === "trail")) {
      prompt = id;
      caption = text;
      drawing = demo === "trail";
      display.prompt(id, text, drawing);
    }
  }

  function chooseGuide(nearby?: Resident) {
    if (!options?.baby || options.court || options.speaking || options.paused || options.dialog || (story && !reduced.matches)) return;
    if (options.hunt) {
      const id = options.hunt.target;
      if (!id) return;
      const point = landmark(id) ? toys[id] : cast.get(id)!.center;
      return contains(point, 24) ? clueButton(id) : field.parentElement!.querySelector<HTMLElement>(".hunt-clue") ?? undefined;
    }
    if (parcel) return parcel.age < 0 ? cast.get(parcel.stop.slug)!.button : undefined;
    if (options.train === "riding") return;
    if (options.train === "boarding") {
      if (options.crew.length) {
        if (!startButton?.isConnected) startButton = field.parentElement!.querySelector(".rail-start");
        return startButton ?? undefined;
      }
      return nearby?.button;
    }
    if (fit) {
      if (!regionButton?.isConnected || regionButton.dataset.region !== area)
        regionButton = field.parentElement!.querySelector('[data-region="' + area + '"]');
      return regionButton ?? undefined;
    }
    if (demo) return;
    const within = ({ x, y }: Point) => Math.abs(x - view.x) * view.scale < screen.width / 2 - 38
      && Math.abs(y - view.y) * view.scale < screen.height / 2 - 89;
    if (visits === 2 && within(chests[area]) && story?.id !== "trail") {
      if (!chestButton?.isConnected || chestButton.dataset.chest !== area)
        chestButton = field.querySelector('[data-chest="' + area + '"]');
      if (chestButton) return chestButton;
    }
    if (area === "pond" && visits % 6 === 4 && within(lamp) && story?.id !== "trail") {
      if (!lampButton?.isConnected) lampButton = field.querySelector("[data-lamp]");
      if (lampButton) return lampButton;
    }
    if (!selected && isActivity(prompt) && within(toys[prompt])) return props.get(prompt);
    if (area === "pond" && visits % 3 !== 0) {
      const a = cast.get(visits % 3 === 1 ? "duck" : "frog")!;
      if (within(a.center)) return a.button;
    }
    const visible = places[area].activities.filter(id => within(toys[id])
      || (id === "bridge" && contains(toys[id], 12)));
    const turn = area === "pond" ? Math.floor(visits / 3) : visits;
    return visible.length ? props.get(visible[turn % visible.length]) : nearby?.button;
  }

  function updateView(next: Camera, size: Screen) {
    if (screen !== size) {
      field.parentElement!.dataset.atlas = verticalAtlas(size) ? "vertical" : "sides";
      field.parentElement!.style.setProperty("--island-half", 640 * overview(size) + "px");
    }
    view = next;
    screen = size;
    const full = view.scale === overview(screen);
    const atLimit = view.scale === zoomLimit(screen, Infinity);
    if (!parcel && !options?.train && !plus?.isConnected) plus = field.parentElement!.querySelector<HTMLButtonElement>(".island-zoom button");
    if (plus && plus.disabled !== atLimit) plus.disabled = atLimit;
    if (fit !== full) {
      fit = full;
      display.overview(full);
    }
    let candidate: Resident | undefined, nearest = Infinity;
    for (const animal of animals) {
      const dx = (animal.center.x - view.x) * view.scale;
      const dy = (animal.center.y - view.y) * view.scale;
      const radius = animal.size * view.scale * .6;
      animal.visible = Math.abs(dx) < screen.width / 2 + radius && Math.abs(dy) < screen.height / 2 + radius;
      // Lay out detailed SVGs just before their first appearance. Keep the
      // button available to keyboard users and the drawing warm on return.
      if (!animal.shown && Math.abs(dx) < screen.width / 2 + 2 * radius + 24
          && Math.abs(dy) < screen.height / 2 + 2 * radius + 24) {
        animal.shown = true;
        animal.button.dataset.shown = "";
      }
      if (parcel) {
        const accessible = Math.abs(dx) <= screen.width / 2 - 18 && Math.abs(dy) <= screen.height / 2 - 68;
        const tab = accessible ? 0 : -1;
        if (animal.button.tabIndex !== tab) {
          animal.button.tabIndex = tab;
          if (accessible) animal.button.removeAttribute("aria-hidden");
          else animal.button.setAttribute("aria-hidden", "true");
        }
      }
      if (Math.abs(dx) > screen.width / 2 - 39 || Math.abs(dy) > screen.height / 2 - 96) continue;
      if (options?.train && options.crew.includes(animal.slug)) continue;
      const distance = Math.hypot(dx, dy) - (animal.button === guide ? 40 : 0);
      if (distance < nearest) {
        nearest = distance;
        candidate = animal;
      }
    }
    const target = chooseGuide(candidate);
    if (guide !== target) {
      if (guide) {
        delete guide.dataset.guide;
        delete guide.dataset.pointing;
      }
      guide = target;
      if (guide) guide.dataset.guide = "true";
    }
  }

  function wake(a: Resident) {
    if (a.slug === "frog") a.position.x = Math.round(a.position.x);
    a.asleep = a.returning = a.automatic = false;
    a.wakeUntil = a.time + 8;
    a.action = a.elapsed = 0;
    a.trip = null;
    a.wait = a.rest;
  }
  function finish(keepDrawing = false) {
    if (!keepDrawing) {
      demo = undefined;
      delete field.dataset.demo;
    }
    if (story) {
      if (story.id === "ball" || story.id === "apple" || onShore(story.id)) props.get(story.id)!.style.translate = "";
      follow = undefined;
      for (const slug of story.actors.keys()) {
        const a = cast.get(slug)!;
        if (slug === "frog") a.position.x = Math.round(a.position.x);
        a.wait = a.rest;
      }
      story = null;
      delete field.dataset.story;
    }
    updatePrompt();
  }
  function begin(id: StoryId, auto: boolean, flowers?: Point[]) {
    finish(id === "trail" && demo === "trail");
    story = startStory(id, auto, slug => {
      const a = cast.get(slug)!;
      wake(a);
      return a.position;
    }, reduced.matches, flowers);
    field.dataset.story = id;
    previous = id;
    if (!auto) {
      options.onDiscover(id);
      if (isActivity(id)) lastPlayed[toys[id].region] = id;
    }
    quiet = 0;
    surpriseAt = 17 + Math.random() * 13;
  }
  function life(dt: number, paused: boolean) {
    if (parcel && parcel.age >= 0) parcel.age = Math.min(5.4, parcel.age + dt);
    if (!paused) {
      clock += dt;
      wonders.tick(dt);
      if (demo && !story) updatePrompt();
      light.rainbow = Math.max(0, light.rainbow - dt);
      if (!parcel && !options.train && !options.hunt && !options.court && !story && !demo && !options.speaking && !light.night && !field.dataset.pressing) quiet += dt;
      if (quiet > surpriseAt) {
        const choices = surprises[area].filter(id => {
          const focus = Object.hasOwn(toys, id) ? toys[id as Toy] : cast.get(scripts[id].roles[0].slug)!.center;
          return fit || (Math.abs(focus.x - view.x) * view.scale < screen.width / 2 - 36
            && Math.abs(focus.y - view.y) * view.scale < screen.height / 2 - 78);
        });
        const alternatives = choices.filter(id => id !== previous);
        const pool = alternatives.length ? alternatives : choices;
        if (pool.length) begin(pool[Math.floor(Math.random() * pool.length)], true);
        else quiet = 0;
      }
    }
    if (story) {
      const before = story.elapsed;
      if (!paused || !story.auto) story.elapsed += dt;
      if (story.elapsed >= story.script.duration) return finish(demo === "trail");
      updatePrompt();
      const id = story.id;
      if (onShore(id) && id !== "shade") {
        const p = shoreFocus(story)!;
        props.get(id)!.style.translate = (p.x - toys[id].x) + "px " + (p.y - toys[id].y) + "px";
        if (id === "fall") {
          if (follow && dt) camera.follow(follow);
          for (const t of [3, 4.3, 5.1, 7.3, 7.82, 8.32]) {
            if (before < t && story.elapsed >= t) {
              wonders.add({ x: riverX(p.y) + (Math.floor(t * 2) % 2 ? 56 : -55), y: p.y }, view.scale, "bubble", paused);
            }
          }
        }
      } else if (id === "ball" || id === "apple") {
        const toy = props.get(id)!;
        const pos = id === "ball" ? ballPose(story) : applePose(story);
        toy.style.translate = "bite" in pos && Number(pos.bite) > .8 ? "" :
          (pos.x - toys[id].x) + "px " + (pos.y - toys[id].y) + "px";
      }
    }
  }

  function paint(dt: number) {
    const paused = reduced.matches || options.paused || options.train === "riding" || !!options.hunt?.flying;
    const before = story;
    life(dt, paused);
    cycle++;
    const sound = options.soundTime();
    for (const animal of animals) {
      const inStory = story?.actors.has(animal.slug);
      const recipient = parcel?.stop.slug === animal.slug;
      const idle = paused && !responding(animal) && !(inStory && !story?.auto) && !recipient;
      if (idle && dt > 0 && !before?.actors.has(animal.slug)) continue;
      if (!idle) animal.time += dt;
      const step = recipient && parcel && parcel.age >= 0
        ? deliveryStep(animal.slug, animal.position, parcel.age)
        : inStory && story ? storyStep(story, animal.slug) : advance(animal, dt, paused || recipient || options.hunt?.target === animal.slug, light.night);
      if (step) animal.position = step.point;
      // Keep the whole island simulation in time while staggering distant
      // SVG updates. Selected animals, gifts and story actors always draw.
      if (dt && !inStory && !recipient && !before?.actors.has(animal.slug) && animal !== selected && !responding(animal)) {
        const distant = fit || camera.flying || field.dataset.dragging;
        const every = distant ? (step ? 2 : 4) : step ? 1 : 2;
        if ((cycle + animal.index) % every) continue;
      }
      const { button, art, size, bottom, slug, position, figure } = animal;
      const { x, y } = storyFoot(story, slug, position);
      const top = y - bottom * size;
      animal.center = { x, y: top + size * .5 };
      if (!animal.visible && !inStory && dt > 0 && !paused) continue;
      button.style.transform = `translate(${x - size / 2}px,${top}px)`;
      const sample = figure.draw(reduced.matches ? 0 : animal.time, step, position,
        animal === selected ? sound : undefined, animal.asleep);
      animal.accent = sample.pose.accent;
      animal.mouth = sample.pose.mouth;
      animal.facing = sample.mirror;
      animal.headLift = sample.pose.headLift;
      if (button.hasAttribute("data-asleep") !== animal.asleep) button.toggleAttribute("data-asleep", animal.asleep);
      if (slug === "fish") {
        // Pitch into the current about the middle of the body. The marker
        // and water stay level while the head and tail turn underneath.
        const trip = animal.trip;
        const flow = trip ? Math.sign(trip.to.depth - trip.from.depth) : 0;
        const angle = .4 * sample.angle + .38 * flow * (step?.walking ?? 0) * (2 * sample.pose.turn - 1);
        art.style.transform = `rotate(${angle}rad)`;
        drawRiver(animal.center, size, animal.time, sample.pose.turn, angle, step?.action ?? 0);
        continue;
      }
      art.style.transform = `translateY(${-sample.lift * size}px) rotate(${sample.angle}rad)`;
      if (animal.decoration && animal.received) {
        const hidden = recipient || animal.asleep;
        if (animal.decoration.hidden !== hidden) animal.decoration.hidden = hidden;
        if (!hidden) dress(animal.decoration, animal, slug, sample.lift, sample.angle);
      }
      animal.center.y -= sample.lift * size;
    }
    // A visiting butterfly can return to a different habitat while the
    // camera stands still. Release the word button when its visit ends.
    if (before && !story && !fit && selected && before.actors.has(selected.slug) && !contains(selected.center, 0)) {
      unselect();
      options.onClear();
    }
    updateView(view, screen);
    if (!camera.flying || !dt) drawEffects(view, screen, clock, light, story, parcel);
  }

  function viewChanged(next: Camera, size: Screen, settled: boolean) {
    if (settled && demo) {
      const point = demo === "trail" ? flowerPath[2] : bubblePool[2];
      if (next.scale === overview(size) || Math.abs(next.x - point.x) * next.scale >= size.width / 2 ||
          Math.abs(next.y - point.y) * next.scale >= size.height / 2 - 52) {
        demo = undefined;
        delete field.dataset.demo;
        updatePrompt();
      }
    }
    if (settled && !parcel && !options?.hunt && !options?.court && options?.train !== "riding" && next.scale !== overview(size)) {
      const moved = regionAt(next) !== area;
      if (moved) {
        area = regionAt(next);
        display.region(area);
      }
      // A pan can leave both a selection and a still picture playing several
      // habitats away. Keep the bookmark on the atlas, but free the button
      // when its subject actually leaves a close view.
      const inView = ({ x, y }: Point) => Math.abs(x - next.x) * next.scale < size.width / 2
        && Math.abs(y - next.y) * next.scale < size.height / 2 - 50;
      const marker = story && shoreFocus(story);
      if (options && ((selected && !inView(selected.center)) ||
          (!selected && story && ![...story.actors.keys()].some(slug => inView(cast.get(slug)!.center))
            && !(marker && inView(marker))
            && !(story.id === "trail" && story.flowers?.some(inView))))) {
        unselect();
        finish();
        options.onClear();
      }
      if (moved) {
        visits = quiet = 0;
        updatePrompt();
      }
    }
    if (settled) {
      for (const id of ["bridge", "crossing"] as const) {
        props.get(id)?.setAttribute("aria-label", "过桥去" + places[bridgeTo(id, next)!].title);
      }
    }
    updateView(next, size);
    // Also redraw when animation is stopped (zoom, keyboard and rotation).
    if (parcel && !parcel.hand && parcel.age < 0 && settled) parcel.from = trayPoint();
    if (options) drawEffects(view, screen, clock, light, story, parcel);
  }

  function tick(now: number) {
    frame = 0;
    if (document.hidden || options.dialog || reduced.matches || options.train === "riding" || options.hunt?.flying) return;
    if (!last || now - last >= 32) {
      paint(last ? Math.min(.08, (now - last) / 1000) : 0);
      last = now;
    }
    const delivering = parcel && parcel.age >= 0 && parcel.age < 5.4;
    if (!options.paused || delivering || (story && !story.auto) || animals.some(responding)) frame = requestAnimationFrame(tick);
  }
  function sync(repaint = true) {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (options.dialog || document.hidden) {
      sounds.stop();
      camera.cancelGesture();
      if (parcel) parcel.hand = undefined;
    }
    // A panel alone does not change a single pose on the island. Do not
    // repaint every joint under a full-screen page or on its way out.
    if (repaint || parcel) paint(0);
    else updateView(view, screen);
    if (!reduced.matches && !options.dialog && !document.hidden && options.train !== "riding" && !options.hunt?.flying)
      frame = requestAnimationFrame(tick);
  }
  function motionChanged() {
    if (reduced.matches) {
      finish();
      if (parcel && parcel.age >= 0) parcel.age = stillTime(parcel.stop.slug);
      for (const a of animals) {
        a.trip = null;
        a.returning = false;
        a.action = 0;
        if (a.slug === "frog") a.position.x = Math.round(a.position.x);
      }
    } else if (story) finish();
    relight();
  }
  function travel(a: Resident, point?: Point) {
    wake(a);
    const trip = planRoam(a.slug, a.position, point);
    trip.auto = false;
    a.action = a.elapsed = 0;
    if (reduced.matches) {
      a.position = trip.to;
      a.trip = null;
    } else a.trip = trip;
  }
  function focusAnimal(a: Resident) {
    camera.frame(size => animalCamera(size, a.slug, a.center));
  }
  function unselect() {
    if (selected) {
      if (reduced.matches) selected.action = 0;
      delete selected.button.dataset.current;
      selected.button.removeAttribute("aria-current");
      selected = undefined;
    }
  }
  function trayPoint(): Point {
    const tray = field.parentElement!.querySelector(".post-tray-art")?.getBoundingClientRect();
    return tray ? { x: tray.left + tray.width / 2, y: tray.top + tray.height / 2 }
      : { x: screen.width / 2, y: screen.height - 48 };
  }
  function setAddress(stop: Stop | null, restore = true) {
    quiet = 0;
    if (parcel) delete cast.get(parcel.stop.slug)!.button.dataset.recipient;
    parcel = null;
    camera.lock(!!stop);
    if (!stop) {
      for (const a of animals) {
        a.button.removeAttribute("aria-hidden");
        a.button.removeAttribute("tabindex");
      }
      if (saved && restore) {
        display.region(area = saved.area);
        camera.frame(saved.frame);
      }
      saved = undefined;
      return;
    }
    saved ??= { frame: camera.currentFrame(), area };
    unselect();
    finish();
    wonders.clear();
    const a = cast.get(stop.slug)!;
    // Anchor the friend's feet while the child aims. A sleeping friend can
    // still receive a gift, and wakes when it arrives.
    if (!a.asleep) wake(a);
    const foot = locate(stop.slug, a.position);
    const center = { x: foot.x, y: foot.y - (a.bottom - .5) * a.size };
    a.button.dataset.recipient = stop.slug;
    parcel = { stop, age: -1, assist: false, from: trayPoint(), sprite: field.querySelector<HTMLElement>(".post-flying")! };
    camera.frame(size => postCamera(size, stop, center));
  }
  function updateRiders() {
    for (const a of animals) {
      const aboard = !!options.train && options.crew.includes(a.slug);
      a.riding = options.train === "riding" && aboard;
      a.button.toggleAttribute("data-boarded", aboard);
      if (options.train) a.button.setAttribute("aria-pressed", String(aboard));
      else a.button.removeAttribute("aria-pressed");
    }
  }
  function clueButton(id: Clue) {
    return landmark(id) ? props.get(id)! : cast.get(id)!.button;
  }
  function showClue(id: Clue) {
    if (id !== options.hunt?.target) return;
    const region = options.hunt.area;
    if (landmark(id)) {
      camera.frame(size => regionCamera(size, region, id));
    } else {
      const a = cast.get(id)!;
      const foot = locate(id, a.position);
      const center = { x: foot.x, y: foot.y - (a.bottom - .5) * a.size };
      camera.frame(size => postCamera(size, { area: region, slug: id }, center));
    }
  }
  function setHunt(before: Hunt | null, hunt: Hunt | null, restore = true) {
    if (before?.target) delete clueButton(before.target).dataset.signal;
    if (hunt?.target && hunt.hint) clueButton(hunt.target).dataset.signal = "";
    if (before && hunt && !hunt.flying && !before.flying &&
        (!hunt.target || hunt.target === before.target)) return;
    quiet = 0;
    camera.cancelGesture();
    camera.lock(!!hunt?.flying);
    unselect();
    finish();
    wonders.clear();
    light.rainbow = 0;
    if (hunt) {
      saved ??= { frame: camera.currentFrame(), area };
      if (hunt.flying) camera.fit();
      else if (hunt.target) {
        if (!landmark(hunt.target)) {
          const a = cast.get(hunt.target)!;
          if (!a.asleep) wake(a);
        }
        showClue(hunt.target);
      } else camera.frame(size => regionCamera(size, hunt.area));
    } else {
      if (saved && restore) camera.frame(saved.frame);
      saved = undefined;
    }
  }
  function encounter(id: Clue, at: Point) {
    const hunt = options.hunt;
    if (!hunt?.target) return;
    const pos = {
      x: screen.width / 2 + (at.x - view.x) * view.scale,
      y: screen.height / 2 + (at.y - view.y) * view.scale,
    };
    // A helper or a keyboard shortcut can reach an off-screen clue.
    const visible = contains(at, 12);
    if (!visible) showClue(hunt.target);
    options.onEncounter(id, visible ? pos : { x: screen.width / 2, y: screen.height / 2 });
  }
  function setTrain(mode: Options["train"], restore = true) {
    quiet = 0;
    camera.lock(mode === "riding");
    if (mode) {
      saved ??= { frame: camera.currentFrame(), area };
      unselect();
      finish();
      wonders.clear();
      if (mode === "riding") {
        platform = { frame: camera.currentFrame(), area };
        camera.fit();
      } else if (platform) {
        area = platform.area;
        display.region(area);
        camera.frame(platform.frame);
        platform = undefined;
      } else if (fit && view.scale < .38) camera.frame(size => regionCamera(size, area));
    } else {
      if (restore && saved) {
        display.region(area = saved.area);
        camera.frame(saved.frame);
      }
      saved = platform = undefined;
    }
  }
  function setCourt(court: Court | null, restore = true) {
    quiet = 0;
    camera.lock(!!court);
    wonders.clear();
    light.rainbow = 0;
    if (court) {
      saved ??= { frame: camera.currentFrame(), area };
      unselect();
      finish();
      if (court === "all") camera.fit();
      else camera.frame(size => courtCamera(size, court));
    } else {
      if (saved && restore) camera.frame(saved.frame);
      saved = undefined;
    }
  }
  // Read live anchors after animation, without measuring the SVGs. The
  // same projection works for a close throw and the whole-island replay.
  function players(): Player[] {
    return animals.map(({ center, slug, size }) => ({
      slug, size: size * view.scale,
      x: screen.width / 2 + (center.x - view.x) * view.scale,
      y: screen.height / 2 + (center.y - view.y) * view.scale,
    }));
  }
  function cheer(slugs: AnimalSlug[]) {
    if (!options.court || options.dialog || document.hidden) return;
    for (const slug of slugs) {
      const a = cast.get(slug)!;
      wake(a);
      if (slug === "frog") travel(a);
      else a.action = reduced.matches ? .45 : .001;
    }
    refresh();
  }
  function overWater(point: Point) {
    const { x, y } = toWorld(screen, view, point);
    const toy = hitToy({ x, y }, view.scale, 0);
    return water(x, y) && toy !== "bridge" && toy !== "crossing";
  }
  function passenger() {
    let best: Resident | undefined, score = Infinity;
    for (const a of animals) {
      if (options.crew.includes(a.slug)) continue;
      const inside = contains(a.center, 35);
      const d = Math.hypot(view.x - a.center.x, view.y - a.center.y);
      const value = d + (inside ? 0 : 3000);
      if (value < score) { best = a; score = value; }
    }
    return best?.slug;
  }
  function assist() {
    if (!parcel || parcel.age >= 0) return;
    parcel.assist = true;
    parcel.from = trayPoint();
    options.onAssist();
    refresh();
  }
  function receive(from?: Point) {
    if (!parcel || parcel.age >= 0 || options.dialog || document.hidden) return;
    const a = cast.get(parcel.stop.slug)!;
    wake(a);
    a.received = true;
    parcel.from = from ?? trayPoint();
    parcel.hand = undefined;
    parcel.age = reduced.matches ? stillTime(a.slug) : 0;
    options.onReceived();
    refresh();
  }
  function dragGift(point?: Point) {
    if (!parcel || parcel.age >= 0 || options.dialog) return;
    parcel.hand = point;
    drawEffects(view, screen, clock, light, story, parcel);
  }
  function dropGift(point: Point) {
    if (!parcel?.hand) return;
    const a = cast.get(parcel.stop.slug)!;
    parcel.hand = undefined;
    if (inReach(point, a, view, screen)) receive(point);
    else assist();
  }
  function refresh() {
    paint(0);
    if (!reduced.matches && !frame && !options.dialog) frame = requestAnimationFrame(tick);
  }
  function goRegion(region: Region) {
    unselect();
    finish();
    options.onClear();
    visits = quiet = 0;
    camera.frame(size => regionCamera(size, region));
    refresh();
  }
  function play(id: Toy, touched?: Point) {
    if (options.hunt?.target && id !== options.hunt.target) {
      if (id !== "bridge" && id !== "crossing") encounter(id, toys[id]);
      wonders.add(touched ?? toys[id], view.scale, "heart", reduced.matches || options.paused);
      return refresh();
    }
    if (id === "bridge" || id === "crossing") return goRegion(bridgeTo(id, view)!);
    if (story?.id === id && onShore(id) && !story.auto) {
      story.nudged = story.elapsed;
      story.taps++;
      const point = touched ?? shoreFocus(story)!;
      wonders.add(point, view.scale, id === "fall" ? "bubble" : "heart", reduced.matches || options.paused);
      if (options.audible && !options.speaking && voice.paused) sounds.play(id === "fall" ? "bubble" : "pop");
      return refresh();
    }
    if (story?.id === "ball" && id === "ball" && !story.auto && !reduced.matches && story.elapsed < 3.78) {
      story.nudged = story.elapsed;
      refresh();
      return;
    }
    if (story?.id === id && !story.auto && !selected && !reduced.matches) {
      // Answer another tap visually without cutting the sentence short.
      wonders.add(toys[id], view.scale, "heart", options.paused);
      return refresh();
    }
    unselect();
    options.onClear();
    visits++;
    const toy = toys[id];
    const found = id === options.hunt?.target;
    if (found) encounter(id, toy);
    if (id !== "fall" && (onShore(id) || fit || !contains(toy, 38) || !contains(cast.get(toy.slug)!.center, 64) || view.scale > 1.25)) {
      camera.frame(size => regionCamera(size, toy.region, id));
    }
    begin(id, false);
    if (id === "fall") {
      const voyage = story!;
      follow = size => paperCamera(size, voyage.elapsed);
      camera.frame(follow);
    }
    sounds.stop();
    if (!found) options.onNarrate(narration[id]);
    refresh();
  }
  // A scene chosen in the book restarts even if it was already on screen.
  // Use the very same river, brush and actors as a tap in the open world.
  function discover(id: Discovery) {
    if (parcel || options.train || options.hunt) return;
    finish();
    if (isActivity(id)) return play(id);
    unselect();
    options.onClear();
    quiet = 0;
    sounds.stop();
    const still = reduced.matches || options.paused;
    const frameAt = (size: Screen) => sceneCamera(size, id);
    camera.frame(frameAt);
    if (id === "trail" || id === "bubbles") {
      wonders.clear();
      if (id === "bubbles") light.rainbow = 0;
      const scale = frameAt(screen).scale;
      const points = id === "bubbles" ? bubblePool : flowerPath;
      points.forEach((point, i) => wonders.plant(point, scale, light, still, i * (id === "trail" ? .18 : .08)));
      const flowers = wonders.flowerTrail(scale);
      if (flowers) begin("trail", false, flowers);
      else options.onDiscover(id);
      demo = id;
      field.dataset.demo = id;
      updatePrompt();
    } else begin(id, false);
    options.onNarrate(discoveryCue(id, light.night, light.weather === "snow"));
    refresh();
  }
  function contains(p: Point, radius: number) {
    return Math.abs(p.x - view.x) * view.scale + radius <= screen.width / 2 &&
      Math.abs(p.y - view.y) * view.scale + radius <= screen.height / 2 - 64;
  }
  function greet(index: number, focus = false) {
    const a = animals[index];
    if (options.hunt) {
      if (options.hunt.flying) return;
      if (story?.actors.has(a.slug)) finish();
      encounter(a.slug, a.center);
      wonders.add(a.center, view.scale, "heart", reduced.matches || options.paused);
      wake(a);
      if (a.slug === "frog") travel(a);
      else a.action = reduced.matches ? .45 : .001;
      return refresh();
    }
    if (options.train) {
      if (options.train === "boarding") {
        wake(a);
        a.action = reduced.matches ? .45 : .001;
        options.onBoard(a.slug);
        refresh();
      }
      return;
    }
    if (parcel) {
      if (a.slug === parcel.stop.slug) {
        if (parcel.age < 0) return receive();
        if (parcel.age > 1.4 && !reduced.matches) parcel.age = .55;
        wonders.add(a.center, view.scale, "heart", reduced.matches || options.paused);
      } else {
        wake(a);
        a.action = reduced.matches ? .45 : .001;
        if (parcel.age < 0) return assist();
      }
      return refresh();
    }
    quiet = 0;
    visits++;
    const link = linked[a.slug];
    // A visitor may be a whole island away from home. Let a tap greet it
    // in place without cancelling the flight and teleporting the hit area.
    const visitor = !focus && story?.actors.has(a.slug) && ["bee", "butterfly", "bird"].includes(a.slug);
    const repeat = visitor || (story && story.id === link && story.elapsed < .48 && selected === a);
    if (!repeat) {
      finish();
      const foot = locate(a.slug, a.position);
      a.center = { x: foot.x, y: foot.y - (a.bottom - .5) * a.size };
    }
    unselect();
    selected = a;
    a.button.dataset.current = "true";
    a.button.setAttribute("aria-current", "true");
    const radius = a.size * view.scale / 2;
    const clipped = (x: number, y: number) =>
      Math.abs(x - view.x) * view.scale + radius > screen.width / 2 ||
      Math.abs(y - view.y) * view.scale + radius > screen.height / 2 - 64;
    const outside = a.slug === "frog"
      ? pads.some(pad => clipped(pad.x, pad.y - (a.bottom - .5) * a.size))
      : clipped(a.center.x, a.center.y);
    const close = !visitor && (focus || radius < 24 || (!fit && outside));
    if (close) focusAnimal(a);
    if (link && !repeat && !focus && !close && (fit || view.scale <= 1.44)) {
      begin(link, false);
    } else if (a.slug === "frog") {
      if (!a.trip) travel(a);
      else a.trip.auto = false;
    } else if (!repeat) {
      wake(a);
      a.action = reduced.matches ? .45 : .001;
    }
    options.onPick(index, focus);
    refresh();
  }
  function inviteButterfly() {
    if (parcel || options.train || options.hunt || options.dialog || (story && !reduced.matches) || light.night || light.weather === "snow") return;
    const flowers = wonders.flowerTrail(view.scale);
    if (!flowers) return;
    begin("trail", false, flowers);
    refresh();
  }
  function pick(point: Point, scale: number): MapPress {
    quiet = 0;
    let hit: Resident | undefined, closest: Resident | undefined;
    let best = Infinity, near = Infinity;
    for (const a of animals) {
      const dx = Math.abs(a.center.x - point.x), dy = Math.abs(a.center.y - point.y);
      const radius = Math.max((options.baby ? 25 : 21) / scale, a.size * .5);
      const distance = Math.hypot(dx, dy);
      if (dx <= radius && dy <= radius && distance < best) {
        best = distance;
        hit = a;
      }
      if (distance < near) {
        closest = a;
        near = distance;
      }
    }
    if (options.train) {
      const invite = hit ?? (closest && near * scale < 52 ? closest : undefined);
      return () => {
        if (options.train !== "boarding") return;
        if (invite) return greet(invite.index);
        if (fit) return goRegion(regionAt(point));
        wonders.add(point, scale, "heart", options.paused || reduced.matches);
        refresh();
      };
    }
    if (parcel) {
      const sender = parcel;
      const target = cast.get(parcel.stop.slug)!;
      const nearTarget = Math.hypot(point.x - target.center.x, point.y - target.center.y) * scale;
      const friend = !hit && nearTarget <= Math.max(36, target.size * scale * .64) ? target : hit;
      return () => {
        if (sender !== parcel || sender.hand) return;
        if (friend) greet(friend.index);
        else assist();
      };
    }
    const touched = (p: Point, radius: number) =>
      Math.hypot(point.x - p.x, point.y - p.y) <= Math.max(radius, (options.baby ? 18 : 14) / scale);
    const ball = story?.id === "ball" ? ballPose(story) : null;
    const apple = story?.id === "apple" ? applePose(story) : null;
    const surprise = story && onShore(story.id) && shoreHit(story, point, 28 / scale) ? story.id : undefined;
    const caught = wonders.catchAt(point, scale);
    // A boat or bridge is still an invitation to play on the phone atlas.
    // Limit the extra padding there so nearby landmarks remain distinct.
    const toy = hitToy(point, scale, fit && scale < .35 ? 10 : options.baby ? 26 : 22);
    const openRoad = !fit && !options.hunt && !demo && story?.id !== "trail";
    const chest = openRoad ? regions.find(id => touched(chests[id], chestSize * .54)) : undefined;
    const lantern = openRoad && touched(lamp, lamp.size * .51);
    const still = reduced.matches || options.paused;
    const atSea = water(point.x, point.y);
    const sound = (kind: Parameters<typeof sounds.play>[0]) => {
      if (options.audible && !options.speaking && !options.dialog && voice.paused) sounds.play(kind);
    };
    const babies = story?.id === "parade" && ducklings(cast.get("duck")!, story.elapsed).some(p =>
      Math.hypot(point.x - p.x, point.y - p.y + 15) < Math.max(30, 22 / scale));
    const tap: MapPress = () => {
      // Keep the current clue reachable even beside a large neighbour,
      // without turning a tap elsewhere in the habitat into an answer.
      const clue = options.hunt?.target;
      if (clue && (landmark(clue) ? toy === clue : touched(cast.get(clue)!.center, homes[clue].size * .51))) {
        return solve(clue);
      }
      if (surprise) return play(surprise, point);
      if (ball && touched(ball, 27)) return play("ball");
      if (apple && apple.bite < .8 && touched(apple, 21)) {
        wonders.add(point, scale, "heart", still);
        return refresh();
      }
      if (babies) return greet(cast.get("duck")!.index);
      if (caught && (!hit || best > hit.size * .27)) {
        if (caught.kind === "bubble") options.onDiscover("bubbles");
        wonders.pop(caught, scale, light, still);
        if (demo) updatePrompt();
        sound(caught.kind === "snow" ? "snow" : "pop");
        return refresh();
      }
      // The painted centre of an animal wins. A leaf or toy beside it can
      // still be reached through the transparent corners of its SVG.
      if (toy && !(ball && toy === "ball") && (!hit || best > hit.size * .46)) return play(toy);
      if (chest && (!hit || best > hit.size * .4)) return options.onSeek(chest);
      if (lantern && (!hit || best > hit.size * .4)) return options.onLight("pond");
      if (hit) return greet(hit.index);
      if (options.hunt?.target) {
        wonders.add(point, scale, "heart", still);
        return refresh();
      }
      if (fit && !atSea) return goRegion(regionAt(point));
      const kind = wonders.plant(point, scale, light, still);
      sound(kind);
      const invited = selected;
      if (selected) {
        unselect();
        options.onClear();
      }
      if (kind === "flower") inviteButterfly();
      // Let the child play with the scenery without cutting off the story.
      if (fit || (story && !invited && !reduced.matches) || !closest) return refresh();
      const friend = invited && Math.hypot(invited.center.x - point.x, invited.center.y - point.y)
        <= invited.size * 1.55 ? invited : near <= closest.size * 1.55 ? closest : null;
      if (!friend) return refresh();
      if (story?.actors.has(friend.slug)) finish();
      // A tap near an animal invites it over, within its own habitat.
      travel(friend, { x: point.x, y: point.y + (friend.bottom - .5) * friend.size });
      refresh();
    };
    const drawPage = demo === "trail";
    if (!options.hunt && !fit && !drawPage && caught && (caught.kind === "bubble" || caught.kind === "firefly") &&
        (!hit || best > hit.size * .27) && !surprise) {
      const sweep = wonders.sweep(caught, point, scale, light, still);
      tap.drawOnSwipe = true;
      tap.paint = p => {
        if (!sweep(p)) return;
        if (caught.kind === "bubble") options.onDiscover("bubbles");
        if (demo) updatePrompt();
        sound("pop");
        if (still) drawEffects(view, screen, clock, light, story, parcel);
      };
      return tap;
    }
    if (!options.hunt && !fit && (drawPage || (!hit && !toy && !chest && !lantern && !surprise && !babies && !caught && !(ball && touched(ball, 27))))) {
      let started = false;
      let drewFlower = false;
      tap.drawOnSwipe = drawPage;
      tap.paint = brushStroke(scale, p => {
        // Drawing during the example takes over immediately. Otherwise its
        // butterfly keeps following the example and ignores the new line.
        if (!started) {
          started = true;
          if (story?.id === "trail") {
            finish(drawPage);
            wonders.clear();
          }
        }
        if (selected) {
          unselect();
          options.onClear();
        }
        if (animals.some(a => Math.hypot(a.center.x - p.x, a.center.y - p.y) < a.size * .44)) return;
        const kind = wonders.plant(p, scale, light, still);
        drewFlower ||= kind === "flower";
        sound(kind);
        // A paused map has no animation frame to show the new mark.
        if (still) drawEffects(view, screen, clock, light, story, parcel);
      });
      tap.onPaintEnd = () => {
        if (started) options.onDiscover("trail");
        if (drewFlower) inviteButterfly();
      };
    }
    return tap;
  }
  function solve(id: Clue) {
    if (id !== options.hunt?.target || options.dialog || document.hidden) return;
    if (landmark(id)) play(id);
    else greet(cast.get(id)!.index);
  }

  function relight() {
    light.relay = !!options.court;
    const night = options.sky === "night" || (options.sky === "auto" && dark.matches);
    if (night !== light.night || options.weather !== light.weather) {
      wonders.clear();
      if (demo || story?.id === "trail") finish();
    }
    if (night && !light.night && !reduced.matches) {
      for (const a of animals) a.wakeUntil = Math.max(a.wakeUntil, a.time + (a.index * 1.39) % 3.2);
    }
    light.night = night;
    if (light.weather === "rain" && options.weather === "clear") light.rainbow = reduced.matches || options.paused ? 8 : 10;
    else if (options.weather !== "clear") light.rainbow = 0;
    light.weather = options.weather;
    if (reduced.matches) {
      for (const a of animals) a.asleep = light.night && !!bedtime[a.slug] && a !== selected && !story?.actors.has(a.slug)
        && !(parcel && parcel.stop.slug === a.slug && parcel.age >= 0);
    }
    sync();
  }
  const camera = islandCamera(field, reduced, viewChanged, pick);
  const visibility = () => sync();
  document.addEventListener("visibilitychange", visibility);
  reduced.addEventListener("change", motionChanged);
  dark.addEventListener("change", relight);
  return {
    configure(next: Options) {
      if (!next.audible || next.speaking || next.address) sounds.stop();
      const addressChanged = next.address?.slug !== parcel?.stop.slug;
      const modeChanged = next.train !== (options?.train ?? null);
      const courtChanged = next.court !== (options?.court ?? null);
      const previousHunt = options?.hunt ?? null;
      const huntChanged = previousHunt !== next.hunt;
      const ridersChanged = modeChanged || next.crew !== options?.crew;
      const panelChanged = next.dialog !== options?.dialog;
      const changed = !options || next.paused !== options.paused
        || next.weather !== options.weather || next.sky !== options.sky;
      options = next;
      if (addressChanged) setAddress(next.address);
      if (modeChanged) setTrain(next.train);
      if (courtChanged) setCourt(next.court);
      if (huntChanged) setHunt(previousHunt, next.hunt);
      if (ridersChanged) updateRiders();
      if (changed || addressChanged || modeChanged || courtChanged || huntChanged) relight();
      else if (panelChanged) sync(false);
      else updateView(view, screen);
    },
    greet, play, discover, goRegion, passenger, showClue, solve,
    players, cheer, overWater, get moving() { return camera.flying; },
    get animating() { return !!frame; },
    assist, receive, dragGift, dropGift,
    selectFromCatalog(index: number) {
      if (options.court) {
        options.court = null;
        setCourt(null, false);
      }
      if (options.hunt) {
        const previous = options.hunt;
        options.hunt = null;
        setHunt(previous, null, false);
      }
      if (options.train) {
        if (options.train === "boarding") {
          focusAnimal(animals[index]);
          return greet(index);
        }
        options.train = null;
        updateRiders();
        setTrain(null, false);
      }
      if (parcel) setAddress(null, false);
      greet(index, true);
    },
    replay() {
      const target = demo === "bubbles" && wonders.popped < 3 ? wonders.bubble
        : demo === "trail" ? wonders.snowman ?? (wonders.lights < 3 ? wonders.firefly : undefined) : undefined;
      if (target) {
        wonders.pop(target, view.scale, light, reduced.matches || options.paused);
        if (options.audible && !options.speaking && voice.paused) sounds.play(target.kind === "snow" ? "snow" : "pop");
        updatePrompt();
        return refresh();
      }
      if (demo) return discover(demo);
      if (!isActivity(prompt)) {
        sounds.stop();
        if (story) {
          for (const slug of story.actors.keys()) {
            const a = cast.get(slug)!;
            if (a.visible) wonders.add(a.center, view.scale, "heart", reduced.matches || options.paused);
          }
          refresh();
        }
        if (voice.paused) options.onNarrate(discoveryCue(prompt, light.night, light.weather === "snow"));
        return;
      }
      play(prompt);
    },
    focusLamp() { if (!contains(lamp, 32)) camera.focus(lamp); },
    focusChest(id: Region) { if (!contains(chests[id], 32)) camera.focus(chests[id]); },
    focusToy(id: Toy) {
      const moving = story?.id === id ? id === "apple" ? applePose(story)
        : id === "ball" ? ballPose(story) : id === "shade" ? undefined : shoreFocus(story) : undefined;
      const point = moving ?? toys[id];
      if (!contains(point, 32) || fit) camera.focus(point);
    },
    focus(index: number) { if (!parcel) focusAnimal(animals[index]); },
    toggle() {
      if (!fit) camera.fit();
      else if (selected) focusAnimal(selected);
      else camera.frame(size => regionCamera(size, area));
    },
    zoom: camera.zoom,
    dispose() {
      sounds.dispose();
      camera.dispose();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", motionChanged);
      dark.removeEventListener("change", relight);
    },
  };
}
