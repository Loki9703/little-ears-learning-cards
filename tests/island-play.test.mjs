import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false, appType: "custom", esbuild: { jsx: "automatic" },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = file => vite.ssrLoadModule("/app/island/" + file);
const { animalProfiles } = await vite.ssrLoadModule("/app/animalMotion.ts");
const { zooBounds } = await vite.ssrLoadModule("/app/zoo/framing.ts");
const { default: prompts } = await vite.ssrLoadModule("/app/play/prompts.json");
const { route, readJourney, loadJourney, saveJourney, presents, postCamera, acceptsDrop } = await load("post.ts");
const { screenPosition, deliveryStep, stillTime, arrival } = await load("delivery.ts");
const { GiftArt } = await load("GiftArt.tsx");
const { ballPose, applePose, startStory, storyFoot } = await load("stories.ts");
const { homes, initialPosition, locate, overview } = await load("world.ts");
const { regions, places, toys, nextActivity, narration, regionCamera } = await load("places.ts");
const { discoveries, discoveryLabel, discoveryCue, readStickers, sceneCamera, bubblePool, flowerPath } =
  await load("discovery.ts");
const { riverX, riverHalfWidth } = await load("scenery.ts");
const { shoreFocus, shoreHit, paperPose, paperCamera } = await load("shore.ts");
const { createWonders, brushStroke } = await load("wonders.ts");
const { touchSamples, createTouchAudio } = await load("touchAudio.ts");
const { islandCamera } = await load("camera.ts");
const slugs = Object.values(animalProfiles).map(profile => profile.slug);
const friends = [...new Map(Array.from({ length: 6 }, (_, round) => route({ start: "pond", round }))
  .flat().map(stop => [stop.slug, stop])).values()];

test("each outing visits all five places, rotating through all 21 friends before local repeats", () => {
  for (const start of regions) {
    const seen = new Map(regions.map(area => [area, []]));
    for (let round = 0; round < 6; round++) {
      const stops = route({ start, round });
      assert.equal(stops[0].area, start);
      assert.deepEqual(new Set(stops.map(stop => stop.area)), new Set(regions));
      for (const { area, slug } of stops) seen.get(area).push(slug);
    }
    for (const group of seen.values()) {
      const count = new Set(group).size;
      assert.equal(new Set(group.slice(0, count)).size, count);
      assert.equal(group[0], group[count] ?? group[0]);
    }
    assert.deepEqual(new Set([...seen.values()].flat()), new Set(slugs));
  }
});

test("the picture, spoken clue and reply all match the recipient, including quiet mode", () => {
  const images = new Set();
  for (const [name, { slug }] of Object.entries(animalProfiles)) {
    const gift = presents[slug];
    assert.ok(prompts[gift.invite].includes(name), name);
    assert.ok(prompts[gift.invite].includes(gift.name), gift.name);
    assert.ok(prompts[gift.reply]);
    const html = renderToStaticMarkup(createElement(GiftArt, { slug }));
    assert.match(html, /viewBox="0 0 100 100"/);
    assert.doesNotMatch(html, /NaN|undefined|Infinity|<image/);
    images.add(html);
  }
  assert.equal(images.size, 21);
});

test("resuming a trip keeps its start, next gift and unopened letter without trusting bad local data", () => {
  for (let sent = 0; sent <= 5; sent++) {
    const saved = { start: "garden", round: 29, sent };
    const resumed = readJourney(JSON.stringify(saved), "woods");
    assert.deepEqual(resumed, { ...saved, start: sent ? saved.start : "woods" });
    if (sent) assert.deepEqual(route(saved)[sent], route(resumed)[sent]);
  }
  for (const invalid of [null, "not JSON", "null", "{}", ...[
    { round: -1 }, { round: "2" }, { round: 2.5 }, { sent: 6 }, { sent: -.5 }, { start: "toString" },
  ].map(change => JSON.stringify({ start: "farm", sent: 2, round: 5, ...change }))]) {
    assert.deepEqual(readJourney(invalid, "plain"), { start: "plain", round: 0, sent: 0 });
  }
  // No storage is required, for example in a private tab that blocks it.
  assert.doesNotThrow(() => saveJourney(loadJourney("pond")));
});

test("friends stay clear of the tray at the edges of their habitat, in both orientations", () => {
  for (const [width, height] of [[320,480], [360,740], [390,844], [568,320], [844,390], [768,1024],
    [1366,768], [1920,1080], [2560,1440]]) {
    const screen = { width, height };
    for (const stop of friends) for (const x of [0, .5, 1]) for (const depth of [0, 1]) {
      const { slug } = stop;
      const foot = locate(slug, { x, depth });
      const size = homes[slug].size;
      const center = { x: foot.x, y: foot.y - size * (zooBounds(slug).bottom - .5) };
      const camera = postCamera(screen, stop, center);
      const p = screenPosition(center, camera, screen);
      const radius = size * camera.scale / 2;
      const label = [slug, width, height, p.x, p.y, radius].join(" ");
      assert.ok(camera.scale > overview(screen), label);
      assert.ok(radius >= 31 && p.x >= radius && p.x <= width - radius, label);
      assert.ok(p.y >= 60 + radius && p.y + radius <= height - (height < 510 ? 68 : 88), label);
      assert.ok(acceptsDrop({ x: p.x + radius + 12, y: p.y }, p, radius * 2));
      assert.ok(!acceptsDrop({ x: p.x + radius * 2.5, y: p.y }, p, radius * 2));
    }
  }
});

test("gift flight stays finite, follows the facing side, and hands off the cane and seedling", () => {
  for (const slug of slugs) {
    const still = deliveryStep(slug, initialPosition(slug), stillTime(slug));
    assert.ok(still.action > 0 && still.action < 1, slug);
    for (let i = 0; i <= 130; i++) {
      const t = i * .05;
      const left = arrival(slug, t, 1, .1);
      const right = arrival(slug, t, -1, .1);
      assert.ok(Object.values(left).every(Number.isFinite), slug);
      assert.ok(left.size >= 0 && left.size <= 1, slug);
      assert.equal(left.x, -right.x);
      assert.equal(left.turn, -right.turn);
      assert.equal(left.y, right.y);
    }
  }
  for (const slug of ["panda", "elephant"]) assert.equal(arrival(slug, 1, 1, 0).size, 0);
  assert.equal(deliveryStep("bear", initialPosition("bear"), 1).gesture, "honey");
});

test("a mid-roll tap lifts the actual ball, not the dog's name button, and it settles back on its spot", () => {
  const story = startStory("ball", false, initialPosition);
  story.elapsed = .71;
  const first = ballPose(story);
  assert.ok(first.x < toys.ball.x - 50 && first.y < toys.ball.y - 35);
  story.nudged = story.elapsed;
  story.elapsed += .29;
  const nudged = ballPose(story);
  assert.ok(nudged.y < ballPose({ ...story, nudged: -1 }).y - 45);
  story.elapsed = story.script.duration;
  const end = ballPose(story);
  assert.equal(end.x, toys.ball.x);
  assert.equal(end.y, toys.ball.y);
  const fruit = startStory("apple", false, initialPosition);
  fruit.elapsed = 1.35;
  assert.ok(applePose(fruit).y > toys.apple.y + 160);
  assert.equal(applePose(fruit).bite, 0);
});

test("the book has a different picture for every story and a playable voice for every setting", async () => {
  const { scripts } = await load("stories.ts");
  assert.deepEqual(new Set(discoveries), new Set([...Object.keys(scripts), "bubbles"]));
  assert.equal(new Set(discoveries.map(discoveryLabel)).size, discoveries.length);
  const voices = new Set(discoveries.map(id => discoveryCue(id, false, false)));
  voices.add(discoveryCue("trail", true, false));
  voices.add(discoveryCue("trail", false, true));
  assert.equal(discoveryCue("trail", true, true), "bookSnow");
  assert.equal(voices.size, discoveries.length + 2);
  for (const cue of voices) {
    assert.ok(prompts[cue]?.length, cue);
    const bytes = await readFile(new URL("../public/audio/play/" + cue + ".wav", import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF", cue);
    assert.ok(bytes.length > 10000, cue);
  }
});

test("only unique known stickers survive a damaged or newer save", () => {
  for (const value of ["not json", null, "{}", "0"]) assert.equal(readStickers(value).size, 0);
  const stamps = readStickers(JSON.stringify(["river", "bridge", "river", "trail", "__proto__", 2, null, "bubbles"]));
  assert.deepEqual(stamps, new Set(["river", "trail", "bubbles"]));
  assert.deepEqual(readStickers(JSON.stringify([...stamps])), stamps);
});

test("the drawing example and bubbles fit between the controls in both orientations", () => {
  for (const [width, height] of [[320,480], [390,844], [568,320], [844,390], [768,1024], [1366,768]]) {
    const screen = { width, height };
    for (const id of ["bubbles", "trail"]) {
      const view = sceneCamera(screen, id);
      for (const p of id === "bubbles" ? bubblePool : flowerPath) {
        const x = width / 2 + (p.x - view.x) * view.scale;
        const y = height / 2 + (p.y - view.y) * view.scale;
        const note = [width, height, id, x, y].join(", ");
        assert.ok(x > 19 && x < width - 19 && y > 84 && y < height - 82, note);
        if (id === "bubbles") assert.ok(Math.abs(p.x - riverX(p.y)) < riverHalfWidth(p.y), note);
      }
    }
  }
});

test("the bubble example waits for little hands and counts assisted and direct taps together", () => {
  const light = { night: false, weather: "clear", rainbow: 0 };
  const w = createWonders(() => true);
  bubblePool.forEach((p, i) => w.plant(p, 1, light, false, i * .08));
  assert.equal(w.catchAt(bubblePool[4], 1), undefined);
  for (let i = 0; i < 450; i++) w.tick(1 / 30);
  assert.equal(w.traces.length, 5);
  const middle = w.catchAt({ x: bubblePool[2].x, y: bubblePool[2].y - 48 }, 1);
  assert.ok(middle);
  w.pop(middle, 1, light, false);
  w.pop(w.bubble, 1, light, false);
  assert.equal(w.popped, 2);
  assert.equal(light.rainbow, 0);
  w.pop(w.bubble, 1, light, false);
  assert.ok(light.rainbow > 0);
  w.clear();
  assert.equal(w.popped, 0);
  assert.equal(w.bubble, undefined);
});

test("a quick sweep pops a row of moving bubbles once, including the first one captured on press", () => {
  const light = { night: false, weather: "clear", rainbow: 0 };
  const w = createWonders(() => true);
  for (const x of [20,70,120,170]) w.add({ x, y: 150 }, 1, "bubble", false);
  const start = { x: 20, y: 150 };
  const sweep = w.sweep(w.catchAt(start, 1), start, 1, light, false);
  w.add({ x: 94, y: 190 }, 1, "bubble", false);
  w.tick(2);
  assert.equal(sweep({ x: 180, y: 114 }), 4);
  assert.equal(sweep(start), 0);
  assert.equal(w.popped, 4);
  assert.ok(light.rainbow > 0);
  assert.ok(w.bubble);
});

test("touches follow terrain, weather, movement, and bounded lifetimes", () => {
  const w = createWonders(x => x < 100);
  const sky = { night: false, weather: "clear", rainbow: 0 };
  const bank = { x: 130, y: 100 }, water = { x: 20, y: 100 };
  assert.equal(w.plant(bank, 1, sky, false), "flower");
  assert.equal(w.plant(bank, 1, { ...sky, night: true }, false), "firefly");
  assert.equal(w.plant(bank, 1, { ...sky, weather: "snow" }, false), "snow");
  w.clear();
  for (let i = 0; i < 3; i++) {
    assert.equal(w.plant(water, .75, sky, false), "bubble");
    w.tick(1);
    const caught = w.catchAt({ ...water, y: 75 }, 1.5);
    assert.ok(caught);
    w.pop(caught, 1.5, sky, false);
    assert.equal(w.catchAt(water, .75), undefined);
    assert.equal(sky.rainbow > 0, i === 2);
  }
  for (let i = 0; i < 120; i++) w.plant(bank, .6, sky, false);
  assert.ok(w.traces.length <= 18);
  w.plant(water, 1, sky, true);
  assert.ok(w.traces.length <= 10);
  w.tick(30);
  assert.equal(w.traces.length, 0);
});

test("three nearby flowers attract the butterfly in drawing order and it returns home", () => {
  const sky = { night: false, weather: "clear", rainbow: 0 };
  const from = initialPosition("butterfly");
  for (const scale of [.4, .75, 1.8]) {
    const w = createWonders(() => false);
    const plant = x => w.plant({ x: 945 + x / scale, y: 440 }, scale, sky, false);
    for (const x of [0, 4, 0, 50]) plant(x);
    assert.equal(w.flowerTrail(scale), undefined);
    plant(100);
    const flowers = w.flowerTrail(scale);
    assert.deepEqual(flowers.map(p => p.x), [945, 945 + 50 / scale, 945 + 100 / scale]);
    assert.ok(flowers.every(p => p.y < 440));
    const story = startStory("trail", false, initialPosition, false, flowers);
    const path = [locate("butterfly", from), ...flowers, locate("butterfly", from)];
    for (const [i, t] of [0, 1.48, 2.68, 3.88, story.script.duration].entries()) {
      story.elapsed = t;
      const p = storyFoot(story, "butterfly", from);
      assert.ok(Math.hypot(p.x - path[i].x, p.y - path[i].y) < 1e-6);
    }
    w.tick(8);
    assert.equal(w.flowerTrail(scale), undefined);
    for (const x of [0, 50, 380]) plant(x);
    assert.equal(w.flowerTrail(scale), undefined);
  }
});

test("a stroke ending in the pond keeps the last flower route without combining opposite banks", () => {
  const w = createWonders(x => x >= 120 && x <= 169);
  const sky = { night: false, weather: "clear", rainbow: 0 };
  for (const x of [0, 40, 80, 120, 160]) w.plant({ x, y: 100 }, 1, sky, false);
  assert.deepEqual(w.flowerTrail(1).map(p => p.x), [0, 40, 80]);
  w.plant({ x: 200, y: 100 }, 1, sky, false);
  assert.equal(w.flowerTrail(1), undefined);
});

test("a winding flower path keeps each corner as the butterfly crosses it", () => {
  const w = createWonders(() => false);
  const light = { night: false, weather: "clear", rainbow: 0 };
  for (const [x, y] of [[900,410],[940,372],[980,461],[1022,375],[1060,445],[1115,386]])
    w.plant({ x, y }, 1, light, false);
  const flowers = w.flowerTrail(1);
  assert.equal(flowers.length, 6);
  const scene = startStory("trail", false, initialPosition, false, flowers);
  for (const [index, p] of flowers.entries()) {
    scene.elapsed = 1.48 + 2.4 * index / (flowers.length - 1);
    const at = storyFoot(scene, "butterfly", initialPosition("butterfly"));
    assert.ok(Math.hypot(at.x - p.x, at.y - p.y) < .001);
  }
});

test("the moon waits for three different fireflies, independently of bubbles and expired touches", () => {
  const w = createWonders(x => x < 10);
  const light = { night: true, weather: "clear", rainbow: 0 };
  for (const x of [1, 100, 190, 280]) w.plant({ x, y: 140 }, 1, light, false);
  const first = w.firefly;
  w.pop(w.bubble, 1, light, false);
  w.pop(first, 1, light, false);
  w.pop(first, 1, light, false);
  w.pop(w.firefly, 1, light, false);
  assert.equal(w.popped, 1);
  assert.equal(w.lights, 2);
  assert.equal(w.moon, 0);
  w.pop(w.firefly, 1, light, false);
  assert.ok(w.moon > 0);
  w.tick(7);
  assert.equal(w.moon, 0);
  w.clear();
  assert.equal(w.lights, 0);
});

test("touching a snowman's hat starts a wave outwards that also works in a still scene", () => {
  const w = createWonders(() => false);
  const light = { night: false, weather: "snow", rainbow: 0 };
  for (const x of [200, 270, 340]) w.plant({ x, y: 300 }, 1, light, false);
  const middle = w.catchAt({ x: 270, y: 256 }, 1);
  assert.equal(middle, w.traces[1]);
  w.pop(middle, 1, light, false);
  assert.equal(w.traces[0].wave, w.traces[2].wave);
  assert.ok(middle.wave < w.traces[0].wave);
  w.pop(w.snowman, 1, light, true);
  assert.ok(w.traces.every(t => t.age > t.wave));
  assert.equal(w.popped, 0);
});

test("the play button cycles once through the attractions of its habitat, leaving bridges as shortcuts", () => {
  for (const id of regions) {
    const expected = places[id].activities.filter(key => key in narration);
    const visited = [];
    for (const key of expected) {
      const next = nextActivity(id, visited.at(-1));
      assert.equal(next, key);
      assert.equal(toys[next].region, id);
      visited.push(next);
    }
    assert.ok(visited.length >= 2);
    assert.equal(nextActivity(id, visited.at(-1)), visited[0]);
  }
});

test("paper sails downstream inside the banks and disappears under both bridge decks", () => {
  const scene = startStory("fall", false, initialPosition);
  let y = 0;
  const covered = new Set();
  for (let i = 0; i <= 180; i++) {
    scene.elapsed = scene.script.duration * i / 180;
    const p = paperPose(scene.elapsed);
    assert.ok(p.y >= y);
    y = p.y;
    assert.ok(Math.abs(p.x - riverX(y)) < riverHalfWidth(y) - 26);
    if (!shoreHit(scene, p, 28)) {
      assert.ok(Math.abs(p.y - 388) < 74 || Math.abs(p.y - 883) < 74);
      covered.add(p.y < 600 ? "north" : "south");
    }
    for (const [width, height] of [[320, 480], [390, 844], [568, 320], [844, 390], [1024, 720]]) {
      const camera = paperCamera({ width, height }, scene.elapsed);
      const x = width / 2 + (p.x - camera.x) * camera.scale;
      const screenY = height / 2 + (p.y - camera.y) * camera.scale;
      assert.ok(x > 40 && x < width - 40 && screenY > 80 && screenY < height - 80);
    }
  }
  assert.equal(covered.size, 2);
  assert.ok(y > 1170);
});

test("sailboats and crab can be tapped in motion and in the still pose on short and tall phones", () => {
  for (const id of ["sail", "ocean", "shade"]) {
    const scene = startStory(id, false, initialPosition, true);
    for (let i = 0; i <= 60; i++) {
      if (i > 0) scene.elapsed = i * scene.script.duration / 60;
      const p = shoreFocus(scene);
      assert.ok(shoreHit(scene, p, 28));
      for (const [width, height] of [[320, 568], [390, 844], [568, 320], [844, 390]]) {
        const c = regionCamera({ width, height }, toys[id].region, id);
        const x = width / 2 + (p.x - c.x) * c.scale;
        const y = height / 2 + (p.y - c.y) * c.scale;
        assert.ok(x > 34 && x < width - 34 && y > 74 && y < height - 85, id + " " + width);
      }
    }
  }
});

test("finger painting ignores jitter, interpolates long strokes and respects zoom", () => {
  for (const scale of [.4, .75, 1.8]) {
    const points = [];
    const paint = brushStroke(scale, p => points.push(p));
    paint({ x: 20, y: 30 });
    paint({ x: 20 + 9 / scale, y: 30 });
    assert.equal(points.length, 1);
    paint({ x: 20 + 160 / scale, y: 30 });
    assert.equal(points.length, 5);
    paint({ x: 90000, y: -5000 });
    assert.equal(points.length, 17);
  }
});

test("map brushes wait for a hold, activity brushes accept a swipe, and interruptions cancel either", t => {
  const field = Object.assign(new EventTarget(), {
    clientWidth: 390, clientHeight: 844, dataset: {},
    contains: node => node === field, setPointerCapture() {}, querySelector: () => ({ style: {} }),
  });
  const doc = Object.assign(new EventTarget(), { defaultView: new EventTarget() });
  const globals = new Map();
  for (const [key, value] of Object.entries({
    document: doc, cancelAnimationFrame() {},
    ResizeObserver: class { observe() {} disconnect() {} },
  })) {
    globals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true });
  }
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let hits = 0, marks = 0, finished = 0, drawOnSwipe = false;
  const cam = islandCamera(field, { matches: true }, () => {},
    () => Object.assign(() => { hits++; }, { drawOnSwipe, paint: () => { marks++; }, onPaintEnd: () => { finished++; } }));
  t.after(() => {
    cam.dispose();
    for (const [key, descriptor] of globals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  function touch(type, x, pointerId = 1) {
    field.dispatchEvent(Object.assign(new Event("pointer" + type), {
      clientX: x, clientY: 343, pointerId, pointerType: "touch", button: 0, isPrimary: pointerId === 1,
    }));
  }
  touch("down", 90);
  t.mock.timers.tick(200);
  touch("up", 90);
  assert.equal(hits, 1);
  touch("down", 90);
  touch("move", 175);
  t.mock.timers.tick(500);
  touch("up", 175);
  assert.equal(marks, 0);
  touch("down", 90);
  t.mock.timers.tick(470);
  touch("move", 175);
  assert.equal(marks, 2);
  touch("down", 200, 2);
  assert.equal(field.dataset.painting, undefined);
  touch("up", 200, 2);
  touch("up", 175);
  touch("down", 120);
  doc.defaultView.dispatchEvent(new Event("blur"));
  t.mock.timers.tick(600);
  assert.equal(marks, 2);
  assert.equal(hits, 1);
  assert.equal(finished, 0);
  touch("down", 90);
  t.mock.timers.tick(510);
  touch("move", 175);
  touch("up", 195);
  assert.equal(finished, 1);

  drawOnSwipe = true;
  const before = marks;
  touch("down", 90);
  touch("up", 91);
  assert.equal(marks, before);
  assert.equal(hits, 2);
  touch("down", 90);
  touch("move", 175);
  assert.equal(field.dataset.painting, "true");
  assert.equal(marks, before + 2);
  touch("up", 195);
  assert.equal(finished, 2);
  touch("down", 90);
  touch("move", 175);
  touch("down", 220, 2);
  touch("up", 220, 2);
  touch("up", 175);
  t.mock.timers.tick(600);
  assert.equal(field.dataset.painting, undefined);
  assert.equal(hits, 2);
  assert.equal(finished, 2);
});

test("browsers without Web Audio get the same short touch effects as mono PCM", async () => {
  for (const kind of ["bubble", "flower", "firefly", "snow", "pop"]) {
    const bytes = await readFile(new URL("../public/audio/effects/island-" + kind + ".wav", import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 16), "WAVEfmt ");
    assert.equal(bytes.readUInt16LE(22), 1);
    assert.equal(bytes.readUInt32LE(24), 22050);
    assert.equal(bytes.readUInt16LE(34), 16);
    assert.equal(bytes.toString("ascii", 36, 40), "data");
    const source = touchSamples(kind, 22050);
    assert.equal(bytes.readUInt32LE(40), source.length * 2);
    assert.ok(source.every((sample, i) => Math.abs(sample - bytes.readInt16LE(44 + i * 2) / 32767) <= 1 / 65534));
  }
});

test("the first touch waits for AudioContext resume and a late resume cannot bypass mute", async t => {
  const mock = (key, value) => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : delete globalThis[key]);
  };
  let starts = 0, stops = 0;
  const pending = [];
  mock("document", { hidden: false });
  mock("AudioContext", class {
    state = "suspended";
    sampleRate = 22050;
    resume() { return new Promise(done => pending.push(done)); }
    createBuffer() { return { copyToChannel() {} }; }
    createBufferSource() { return { connect() {}, start() { starts++; }, stop() { stops++; } }; }
    async close() {}
  });
  const first = createTouchAudio(), late = createTouchAudio();
  first.play("bubble");
  await pending.shift()();
  assert.equal(starts, 1);
  late.play("pop");
  late.stop();
  await pending.shift()();
  assert.equal(starts, 1);
  first.dispose();
  late.dispose();
  assert.equal(stops, 1);
});

test("drawing feedback uses short, quiet, distinct effects with smooth release", () => {
  for (const rate of [22050, 44100, 48000]) {
    const tracks = new Set();
    for (const kind of ["bubble","flower","firefly","snow","pop"]) {
      const audio = touchSamples(kind, rate);
      assert.ok(audio.length / rate < .25);
      assert.equal(Math.abs(audio[0]), 0);
      assert.ok(Math.abs(audio.at(-1)) < .0001);
      assert.ok(audio.every(v => Number.isFinite(v) && Math.abs(v) < .5));
      assert.ok(audio.some(v => Math.abs(v) > .02));
      tracks.add(audio.join(","));
    }
    assert.equal(tracks.size, 5);
  }
});
