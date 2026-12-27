import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false, appType: "custom",
  esbuild: { jsx: "automatic" },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());

const { dinosaurIllustrationByName, dinosaurRigs } = await vite.ssrLoadModule("/app/dinosaurMotion.ts");
const { entrance, performances, planJourney, sampleJourney, project, valleyPose, destinationAt, nextStop } =
  await vite.ssrLoadModule("/app/valley/motion.ts");
const { default: DinosaurValley } = await vite.ssrLoadModule("/app/valley/DinosaurValley.tsx");
const slugs = Object.values(dinosaurIllustrationByName);
const screens = [
  [320, 568, 72, 400], [390, 844, 76, 682], [718, 1021, 123, 907], [667, 375, 64, 300], [1280, 720, 78, 605],
].map(([width, height, ceiling, floor]) => ({
  width, height, ceiling, floor, bounds: { left: .06, right: .94, top: .11, bottom: .85 },
}));
const near = { x: .5, depth: 1, direction: -1 };

test("the full-screen valley exposes a named performance for every dinosaur", () => {
  const items = Object.keys(dinosaurIllustrationByName).map(name => ({ name, pinyin: "拼音", sound: "叫声" }));
  assert.equal(items.length, 20);
  assert.deepEqual(Object.keys(performances).sort(), [...slugs].sort());
  assert.equal(new Set(slugs.map(slug => performances[slug].label)).size, 20);
  items.forEach(({ name }, index) => {
    const slug = slugs[index];
    const html = renderToStaticMarkup(createElement(DinosaurValley, {
      items, index, speakerOn: true, lessonOn: true, playStage: null, player: { current: null },
    }));
    assert.ok(html.includes('data-dinosaur="' + slug + '"'));
    assert.ok(html.includes(name + "的专属动作，" + performances[slug].label));
    assert.ok(html.includes("听" + name + "的名字和模拟叫声，再听小故事"));
    assert.match(html, /暂停探索/);
    assert.match(html, /恐龙图鉴/);
    assert.doesNotMatch(html, /拉近镜头|拉远镜头/);
  });
});

test("each special motion has its own choreography and yields to call lip sync", () => {
  const signatures = new Set();
  for (const slug of slugs) {
    const trip = planJourney(slug, screens[3], near, "perform", near, true);
    const samples = [];
    for (let i = 0; i <= 40; i++) {
      const time = trip.duration * i / 40;
      const step = sampleJourney(slug, trip, time);
      const { pose, tilt, lift } = valleyPose(slug, 0, step);
      const fields = [pose.head, pose.headLift, pose.tail, pose.footAY, pose.footBY,
        pose.wings, pose.accent, pose.mouth, tilt, lift];
      assert.ok(fields.every(Number.isFinite), slug);
      samples.push(fields.map(n => Math.round(n * 1000)));
      assert.equal(valleyPose(slug, time, step, .63).pose.mouth, .63);
    }
    assert.ok(samples.some(s => s.join() !== samples[0].join()), slug);
    signatures.add(JSON.stringify(samples));
  }
  assert.equal(signatures.size, 20);
});

test("edge performances face into the clearing and reserve space before the gesture", () => {
  for (const view of screens) for (const direction of [-1, 1]) {
    const from = { x: direction < 0 ? 0 : 1, depth: 0, direction };
    for (const slug of ["iguanodon", "hadrosaurus", "therizinosaurus", "brachiosaurus", "stegosaurus", "ankylosaurus"]) {
      const trip = planJourney(slug, view, from, "perform", near, false);
      assert.equal(trip.to.direction, ["stegosaurus", "ankylosaurus"].includes(slug) ? direction : -direction);
    }
    for (const [slug, clearance] of [["deinonychus", .17], ["pachycephalosaurus", .26], ["brachiosaurus", .14]]) {
      const trip = planJourney(slug, view, from, "perform", near, false);
      const setup = trip.setup?.duration ?? 0;
      const at = t => sampleJourney(slug, trip, setup + performances[slug].seconds * t);
      if (setup) {
        const before = sampleJourney(slug, trip, setup - .0001);
        assert.equal(before.action, 0);
        assert.ok(Math.abs(at(0).point.depth - before.point.depth) < .0001);
      }
      const box = project(view, at(.505).point, false);
      assert.ok(box.top >= view.ceiling + clearance * box.size - .01);
      assert.ok(Math.abs(at(.505).action - .505) < .0001);
      if (slug === "deinonychus") {
        assert.equal(at(.24).point.depth, at(.81).point.depth);
        const { lift, pose } = valleyPose(slug, 0, at(.505));
        assert.ok(lift > .14 && pose.footAY < 0 && pose.footBY < 0);
      }
    }
  }
});

test("spinosaurus reaches the shallow water and plants its feet before splashing", async () => {
  const { drawEffects } = await vite.ssrLoadModule("/app/valley/effects.ts");
  for (const view of screens) for (const x of [.1, .9]) {
    const trip = planJourney("spinosaurus", view, { ...near, x }, "perform", near, false);
    assert.equal(trip.to.depth, 0);
    assert.ok(trip.to.x >= .31 && trip.to.x <= .69);
    for (const t of [.23, .375, .42, .58, .83]) {
      const time = trip.duration * t;
      const step = sampleJourney("spinosaurus", trip, time);
      const box = project(view, step.point, false);
      const { pose, lift, tilt } = valleyPose("spinosaurus", time, step);
      const drops = [];
      const ctx = new Proxy({ ellipse: (...args) => drops.push(args) }, { get: (obj, key) => obj[key] ?? (() => {}) });
      drawEffects(ctx, "spinosaurus", step, box, view.bounds, { mirror: 1, angle: tilt, lift }, pose);
      assert.equal(drops.length > 0, t > .39);
      if (t > .39) assert.equal(box.base, project(view, trip.to, false).base);
    }
  }
});

test("travel, performance and recall stay in the usable area in both orientations", () => {
  for (const view of screens) {
    for (const slug of slugs) {
      const flying = dinosaurRigs[slug].kind === "winged";
      const entry = project(view, entrance, flying);
      let start = near;
      for (const kind of ["perform", "walk", "walk", "perform", "call"]) {
        const target = kind === "call" ? near : destinationAt(view, start.x < .5 ? 1 : 0, 0, flying);
        const trip = planJourney(slug, view, start, kind, target, false);
        for (let i = 0; i <= 40; i++) {
          const { point } = sampleJourney(slug, trip, trip.duration * i / 40);
          const box = project(view, point, flying);
          assert.equal(box.size, entry.size, slug + " " + kind);
          assert.ok(box.left >= 0 && box.left + box.bodyWidth <= view.width, slug);
          assert.ok(box.top >= view.ceiling - .001 && box.base <= view.floor + .001, slug);
        }
        start = trip.to;
      }
      assert.equal(start.depth, near.depth);
      assert.equal(start.x, .5);
      assert.equal(project(view, start, flying).size, entry.size, slug);
    }
  }
});

test("the same silhouette fits at entrance, at screen edges and after recall", () => {
  for (const view of screens) {
    for (const flying of [true, false]) {
      const entry = project(view, entrance, flying);
      const close = project(view, near, flying);
      assert.equal(entry.size, close.size);
      if (view.width < view.height) {
        assert.ok(Math.abs(entry.bodyWidth / view.width - .27) < 1e-6);
        const left = project(view, { x: 0, depth: .5 }, flying);
        const right = project(view, { x: 1, depth: .5 }, flying);
        assert.ok(right.cx - left.cx >= .69 * view.width);
      } else {
        const height = entry.bodyHeight / (view.floor - view.ceiling);
        assert.ok(entry.bodyWidth <= view.width * .27 && height > .32 && height <= .39 + 1e-6);
      }
      for (const x of [0, .2, .5, .9, 1]) for (const depth of [0, .5, 1]) {
        const box = project(view, { x, depth }, flying);
        assert.equal(box.bodyWidth, entry.bodyWidth);
        assert.equal(box.bodyHeight, entry.bodyHeight);
      }
      assert.ok(entry.cx === view.width / 2 && entry.top >= view.ceiling);
      assert.ok(close.base > entry.base);
    }
  }
});

test("the walkable meadow reaches both sides and tracks taps from shore to foreground", () => {
  for (const view of screens) {
    const far = project(view, destinationAt(view, 0, 0, false), false);
    const front = project(view, destinationAt(view, 1, 1, false), false);
    assert.ok(front.base - far.base > view.height * .30);
    assert.ok(far.cx <= view.width * .26 && front.cx >= view.width * .74);
    for (const y of [far.base, (far.base + front.base) / 2, front.base]) {
      const left = destinationAt(view, 0, y / view.height, false);
      const right = destinationAt(view, 1, y / view.height, false);
      const walk = planJourney("stegosaurus", view, { ...left, direction: 1 }, "walk", right, false);
      const initial = project(view, walk.from, false);
      const end = project(view, walk.to, false);
      assert.ok(end.cx - initial.cx > view.width * .46);
      for (let i = 0; i <= 12; i++) {
        const sample = sampleJourney("stegosaurus", walk, walk.duration * i / 12);
        const box = project(view, sample.point, false);
        assert.ok(Math.abs(box.base - y) < .01);
        assert.ok(Math.abs(box.size - initial.size) < .01);
      }
    }
  }
});

test("airborne destinations follow the center of the wings across the expanded sky", () => {
  for (const view of screens) {
    for (const x of [.07, .5, .93]) {
      for (const depth of [.07, .36, .68, .95]) {
        const box = project(view, { x, depth }, true);
        const y = (box.base - box.bodyHeight / 2) / view.height;
        const target = destinationAt(view, x, y, true);
        assert.ok(Math.abs(target.depth - depth) < .001);
      }
    }
  }
});

test("long trips and fast recalls keep the leg cadence readable", () => {
  for (const view of screens) {
    for (const slug of slugs) {
      const from = { x: 0, depth: 0, direction: 1 };
      for (const kind of ["walk", "perform", "call"]) {
        const trip = planJourney(slug, view, from, kind, kind === "call" ? near : { x: 1, depth: 1 }, false);
        const [start, end] = kind === "perform" ? performances[slug].travel ?? [0, 1] : [0, 1];
        assert.ok(trip.cycles <= 3 * (end - start) * trip.duration, slug);
      }
    }
  }
});

test("exploration crosses the valley, returns to the foreground and can be interrupted", () => {
  for (const random of [0, .45, 1]) {
    const stop = nextStop(near, 0, random);
    assert.ok(stop.depth < .47);
    const across = nextStop({ ...stop, direction: -1 }, 1, random);
    assert.ok(Math.abs(across.x - stop.x) > .6 && across.depth > .6);
    assert.ok(nextStop({ ...across, direction: 1 }, 2, random).depth > .9);
    const view = screens[1];
    const trip = planJourney("stegosaurus", view, near, "walk", stop, true);
    const current = sampleJourney("stegosaurus", trip, trip.duration * .41).point;
    const recall = planJourney("stegosaurus", view, current, "call", near, false);
    assert.equal(recall.auto, false);
    assert.deepEqual(project(view, recall.from, false), project(view, current, false));
    assert.ok(recall.to.depth > current.depth);
  }
});
