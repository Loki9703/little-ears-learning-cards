import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after } from "node:test";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false, appType: "custom", server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = file => vite.ssrLoadModule("/app/island/" + file + ".ts");
const { beginWalk, lightTargets, lightHits, readLights, saveLights, loadLights, designs, skyOrder, shapes,
  burstFrame, samplePath, drawing, lamp } = await load("lights");
const { nextCourt, courtCamera, team } = await load("relay");
const { friends } = await load("post");
const { chests, chestSize } = await load("treasure");
const { regions, regionAt, hitToy } = await load("places");
const { homes, locate, pondCamera } = await load("world");
const { distance } = await load("railway");
const { createFireworkAudio, flightTime } = await load("fireworkAudio");
const { zooBounds } = await vite.ssrLoadModule("/app/zoo/framing.ts");
const screens = [[320,480],[320,568],[375,667],[390,844],[430,900],[480,320],[568,320],[667,375],
  [844,390],[540,481],[681,520],[820,1180],[1366,768],[1920,1080],[2560,1440]];

test("the lantern belongs to the road, clear of the chest, flower, bird and both bridges", () => {
  assert.ok(distance(chests.pond, lamp) > (chestSize + lamp.size) / 2);
  for (const [width,height] of screens) {
    const c = pondCamera({ width,height });
    assert.equal(hitToy(lamp, c.scale, 26), undefined);
    const y = height / 2 + (lamp.y - c.y) * c.scale;
    assert.ok(y - lamp.size/2 * c.scale >= 65 && y <= height - 80);
  }
  for (const x of [0, 1]) for (const depth of [0, 1]) {
    const bird = locate("bird", { x, depth, direction: 1 });
    assert.ok(bird.y + homes.bird.size * zooBounds("bird").below < lamp.y - lamp.size * .32);
  }
});

test("a goldfish close-up stays in the pond on both sides of the river bend", () => {
  for (const x of [0, .5, 1]) for (let depth = 0; depth <= 1; depth += .01) {
    const p = locate("fish", { x, depth, direction: 1 });
    assert.equal(regionAt({ x: p.x, y: p.y - homes.fish.size * (zooBounds("fish").bottom - .5) }), "pond");
  }
});

test("each animal and star has its own hit area throughout the walk, including short landscape screens", () => {
  for (const [width,height] of screens) for (const area of regions) {
    const screen = { width, height }, cam = courtCamera(screen, area);
    const positions = friends[area].map(slug => {
      const size = homes[slug].size;
      const players = [];
      for (const x of [0, .5, 1]) for (const depth of [0, .5, 1]) {
        const p = locate(slug, { x, depth, direction: 1 });
        players.push({
          slug, size: size * cam.scale, x: width/2 + (p.x - cam.x) * cam.scale,
          y: height/2 + (p.y - (zooBounds(slug).bottom - .5) * size - cam.y) * cam.scale,
        });
      }
      return lightTargets(players, area, screen);
    });
    for (const [i, group] of positions.entries()) for (const p of group) {
      const tag = [width, height, p.slug].join(" ");
      const r = p.diameter / 2;
      assert.ok(r >= 22 && p.star.x >= r && p.star.x <= width - r, tag);
      assert.ok(p.star.y >= r + 64 && p.star.y <= height - r - 68, tag);
      assert.ok(distance(p.star, p) >= r + p.size * .19, tag);
      for (const others of positions.slice(i+1)) for (const q of others) {
        const gap = Math.max(Math.abs(p.star.x - q.star.x), Math.abs(p.star.y - q.star.y));
        assert.ok(gap >= p.diameter, tag + " overlaps " + q.slug);
        assert.ok(distance(p.star, q) >= r && distance(q.star, p) >= r, tag);
        for (const at of [p, p.star]) assert.deepEqual(lightHits([p, q], at, at), [p.slug], tag);
      }
    }
  }
});

test("a single coalesced sweep picks up the stars in either direction without counting neighbours twice", () => {
  const targets = lightTargets(["dog","cat","rabbit","fish"].map((slug,i) => ({
    slug, x: 135 * i + 100, y: 220, size: 70,
  })), "garden", { width: 650, height: 440 });
  const [a,,b] = targets;
  assert.equal(targets.length, 3);
  assert.deepEqual(lightHits(targets, a, b), ["dog","cat","rabbit"]);
  assert.deepEqual(lightHits(targets, b, a), ["rabbit","cat","dog"]);
  assert.deepEqual(lightHits(targets, a.star, a.star), ["dog"]);
  assert.deepEqual(lightHits(targets, { x: 10, y: 15 }, { x: 300, y: 15 }), []);
});

test("a visit resumes incomplete places and replays finished ones without losing previous lights", t => {
  for (const raw of ["{}", "0", "bad", "null"]) assert.deepEqual(readLights(raw), []);
  assert.deepEqual(readLights('["frog","frog","bogus",null,{"x":3}]'), ["frog"]);
  const saved = [...friends.pond, "lion"];
  assert.deepEqual(beginWalk("plain", saved).lit, ["lion"]);
  assert.deepEqual(beginWalk("pond", saved).lit, []);
  assert.deepEqual(saved, [...friends.pond, "lion"]);
  assert.equal(nextCourt("garden", saved), "plain");
  assert.equal(readLights(JSON.stringify(team)).length, 21);
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw Error("denied"); } });
  assert.deepEqual(loadLights(), []);
  assert.doesNotThrow(() => saveLights(saved));
});

test("freehand fireworks keep the direction, endpoints and relative proportions of the child's line", () => {
  assert.equal(drawing([{ x: 12, y: 7 },{ x: 19, y: 4 }]), undefined);
  const a = { x: 120, y: 140 }, b = { x: 200, y: 140 }, c = { x: 200, y: 180 };
  const result = drawing([a, a, b, c, c]);
  assert.equal(result.radius, 40);
  assert.equal(result.shape.length, 65);
  assert.deepEqual(result.shape[0], { x: -1, y: -.5 });
  assert.deepEqual(result.shape.at(-1), { x: 1, y: .5 });
  assert.deepEqual(samplePath([a,a,b,c,c], 4)[2], b);
  assert.deepEqual(samplePath([a,a], 84), [a]);
  const long = Array.from({ length: 3000 }, (_, i) => ({ x: i/11, y: 60 * Math.sin(i/110) }));
  assert.ok(drawing(long).shape.every(p => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1));
});

test("every place gets a different display and even an edge tap keeps the outline between the controls", () => {
  assert.deepEqual(new Set(skyOrder), new Set(regions));
  assert.equal(new Set(skyOrder.map(id => designs[id].name)).size, 5);
  assert.equal(new Set([...shapes.values()].map(points => JSON.stringify(points))).size, 5);
  for (const [width,height] of screens) for (const x of [0,width]) for (const y of [0,height]) {
    const frame = burstFrame({width,height}, { x, y }, 3000);
    for (const points of shapes.values()) for (const p of points) {
      const xx = frame.x + frame.radius * p.x, yy = frame.y + frame.radius * p.y;
      assert.ok(xx > 0 && xx < width && yy > 64 && yy < height - 68);
    }
  }
});

test("the local firework whistles upward, then peaks as the trail reaches the burst", async () => {
  const wav = await readFile(new URL("../app/island/island-firework.wav", import.meta.url));
  assert.equal(wav.toString("ascii", 8, 16), "WAVEfmt ");
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt16LE(34), 16);
  const rate = wav.readUInt32LE(24);
  const samples = Float32Array.from({ length: wav.readUInt32LE(40) / 2 }, (_, i) => wav.readInt16LE(44 + 2*i) / 32768);
  const segment = (start, end) => samples.slice(Math.round(rate * start), Math.round(rate * end));
  const peak = data => data.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  const crossings = data => data.filter((v, i) => v > 0 && data[i-1] <= 0).length;
  // Compare equal parts of the climb, clear of the initial ignition noise.
  const early = segment(.2 * flightTime, .4 * flightTime);
  const high = segment(.65 * flightTime, .85 * flightTime);
  assert.ok(flightTime >= .9 && peak(high) > .02);
  assert.ok(peak(early) > .01 && crossings(high) > crossings(early) * 1.25);
  const boom = samples.findIndex(v => Math.abs(v) > .15) / rate;
  assert.ok(Math.abs(boom - flightTime) < .02);
  assert.ok(peak(samples) < .5 && peak(segment(boom, boom + .1)) > 3 * peak(high));
  assert.ok(peak(segment(boom + .22, boom + .5)) > .01);
  assert.ok(peak(samples.slice(-500)) < .002);
});

test("overlapping fireworks share one decoded clip and mute cancels both live and pending launches", async t => {
  const mock = (name, value) => {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => old ? Object.defineProperty(globalThis, name, old) : delete globalThis[name]);
  };
  let now = 0, decodes = 0, stops = 0;
  const starts = [];
  mock("document", { hidden: false });
  mock("performance", { now: () => now });
  mock("fetch", async () => new Response(new Uint8Array(4)));
  mock("AudioContext", class {
    state = "running";
    async decodeAudioData() { decodes++; return {}; }
    createGain() { return { gain: {}, connect() {} }; }
    createBufferSource() {
      return {
        connect(node) { return node; },
        start(_, offset) { starts.push(offset); },
        stop() { stops++; },
      };
    }
    async close() {}
  });
  const audio = createFireworkAudio();
  const first = audio.play(false, () => 0);
  audio.stop();
  await first;
  assert.deepEqual(starts, []);
  await audio.play(false, () => .052);
  now += 220;
  await audio.play(false, () => 0);
  assert.deepEqual(starts, [.052, 0]);
  assert.equal(decodes, 1);
  assert.equal(stops, 0);
  now += 220;
  await audio.play(false, () => flightTime + .2);
  assert.equal(starts.length, 2);
  audio.dispose();
  assert.equal(stops, 2);
});

test("new Mandarin prompts have matching local speech, including help and completion", async () => {
  const { default: prompts } = await vite.ssrLoadModule("/app/play/prompts.json");
  for (const id of ["glowLamp","glowHello","glowMore","glowDone","glowAll","glowDraw"]) {
    assert.ok(prompts[id]?.length);
    const file = await readFile(new URL("../public/audio/play/" + id + ".wav", import.meta.url));
    assert.equal(file.toString("ascii",0,4), "RIFF");
    assert.equal(file.readUInt32LE(24), 22050);
    assert.ok(file.length > 20000);
  }
});
