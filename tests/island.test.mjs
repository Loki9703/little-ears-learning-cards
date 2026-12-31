import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false, appType: "custom", esbuild: { jsx: "automatic" },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { animalProfiles } = await vite.ssrLoadModule("/app/animalMotion.ts");
const { zooBounds } = await vite.ssrLoadModule("/app/zoo/framing.ts");
const { default: AnimalMap } = await vite.ssrLoadModule("/app/island/AnimalMap.tsx");
const { islandCamera } = await vite.ssrLoadModule("/app/island/camera.ts");
const { island, pads, pond, riverHalfWidth, riverX } = await vite.ssrLoadModule("/app/island/scenery.ts");
const { riverWindow } = await vite.ssrLoadModule("/app/island/river.ts");
const {
  homes, initialPosition, locate, planRoam, islandStep, overview, startCamera, animalCamera, constrain, moveCamera, toWorld,
} = await vite.ssrLoadModule("/app/island/world.ts");
const items = Object.keys(animalProfiles).map(name => ({ name, pinyin: "", sound: "", prompt: "" }));
const slugs = items.map(({ name }) => animalProfiles[name].slug);
const screens = [[320, 480], [320, 568], [390, 844], [568, 320], [667, 320], [844, 390], [820, 1180], [1280, 720], [1920, 1080]];

test("one continuous map contains one illustrated, named button for each animal", () => {
  assert.equal(slugs.length, 21);
  assert.deepEqual(Object.keys(homes).sort(), [...slugs].sort());
  const html = renderToStaticMarkup(createElement(AnimalMap, { items, speakerOn: true, player: { current: null } }));
  assert.deepEqual(Array.from(html.matchAll(/data-resident="([^"]+)"/g), m => m[1]), slugs);
  assert.equal(html.match(/class="flat-illustration/g).length, items.length);
  const fish = html.indexOf('data-resident="fish"');
  assert.ok(html.indexOf("<canvas") >= 0 && html.indexOf("<canvas") < fish);
  assert.ok(html.indexOf('class="island-river"') > fish, "water is painted in front of the fish");
  for (const { name } of items) {
    assert.ok(html.includes('aria-label="' + name + "，" + homes[animalProfiles[name].slug].area + '"'));
  }
  for (const cue of ["返回动物园", "放大地图", "缩小地图", "找动物", "家长菜单", "暂停探索"]) assert.ok(html.includes(cue));
});

test("automatic walks and invitations stop in the same habitat even when tapping far away", () => {
  for (const slug of slugs) {
    const h = homes[slug];
    let from = initialPosition(slug);
    for (const target of [undefined, undefined, { x: -900, y: 9000 }, { x: 9000, y: -900 }, undefined]) {
      const trip = planRoam(slug, from, target);
      assert.equal(trip.auto, !target);
      assert.ok(trip.duration > 0);
      const start = locate(slug, from);
      assert.deepEqual(locate(slug, islandStep(slug, trip, 0).point), start);
      for (let i = 0; i <= 60; i++) {
        const { point } = islandStep(slug, trip, trip.duration * i / 60);
        const { x, y } = locate(slug, point);
        assert.ok(point.x >= 0 && point.x <= 1 && point.depth >= 0 && point.depth <= 1, slug);
        assert.ok(x > h.size / 2 && x < island.width - h.size / 2 && y > h.size && y < island.height, slug);
        if (slug === "duck" || slug === "goose") {
          assert.equal(h.area, "荷花池");
          assert.ok(((x - pond.x) / 218) ** 2 + ((y - pond.y) / 161) ** 2 < 1);
        }
      }
      from = islandStep(slug, trip, trip.duration).point;
      const end = locate(slug, from);
      const expected = locate(slug, trip.to);
      assert.ok(Math.hypot(end.x - expected.x, end.y - expected.y) < 1e-8, slug);
      if (slug === "frog") assert.deepEqual(end, pads[from.x]);
    }
  }
});

test("the turning goldfish including its fan tail fits under the river surface at both banks", () => {
  const { size } = homes.fish;
  // A tail tip can swing through an 80-unit radius in the 128-unit drawing.
  const radius = size * 80 / 128;
  for (const x of [0, 1]) {
    for (let i = 0; i <= 100; i++) {
      const foot = locate("fish", { x, depth: i / 100 });
      const y = foot.y - size * (zooBounds("fish").bottom - .5);
      assert.ok(y - radius > riverWindow.top && y + radius < riverWindow.top + riverWindow.height);
      assert.ok(foot.x - radius > riverWindow.left && foot.x + radius < riverWindow.left + riverWindow.width);
      for (let j = 0; j < 72; j++) {
        const angle = j * Math.PI / 36;
        const px = foot.x + Math.cos(angle) * radius, py = y + Math.sin(angle) * radius;
        assert.ok(Math.abs(px - riverX(py)) < riverHalfWidth(py) - 4, "clear of the bright shoreline");
      }
    }
  }
});

test("the fish faces its local direction of travel through a bend and after a tap", () => {
  let from = initialPosition("fish");
  for (const target of [undefined, undefined, { x: 1550, y: 700 }, { x: 1310, y: 600 }]) {
    const trip = planRoam("fish", from, target);
    const sample = t => islandStep("fish", trip, t * trip.duration).point;
    for (let i = 1; i < 100; i++) {
      const t = i / 100;
      const delta = locate("fish", sample(t + .001)).x - locate("fish", sample(t - .001)).x;
      if (Math.abs(delta) > .001) assert.equal(sample(t).direction, Math.sign(delta));
    }
    from = sample(1);
  }
});

test("the overview fits the island and every resident is reachable after resizing", () => {
  for (const [width, height] of screens) {
    const screen = { width, height };
    const full = constrain(screen, { x: -999, y: 9999, scale: 0 });
    assert.equal(full.scale, overview(screen));
    assert.ok(island.width * full.scale <= width + .001 && island.height * full.scale <= height + .001);
    assert.equal(full.x, island.width / 2);
    assert.equal(full.y, island.height / 2);
    const start = startCamera(screen);
    for (const slug of slugs) {
      const { size } = homes[slug];
      const { x, y } = locate(slug, initialPosition(slug));
      const middle = y - (zooBounds(slug).bottom - .5) * size;
      const camera = constrain(screen, { x, y: middle, scale: 1 });
      assert.ok(Math.abs(x - camera.x) < width / 2 - 38);
      assert.ok(Math.abs(middle - camera.y) < height / 2 - 70);
      if (["duck", "goose", "frog"].includes(slug)) {
        assert.ok(Math.abs(x - start.x) * start.scale < width / 2 - 28);
        assert.ok(Math.abs(middle - start.y) * start.scale < height / 2 - 60);
      }
    }
  }
});

test("pinching preserves the point beneath the moving fingers and cannot pan past the coastline", () => {
  const screen = { width: 390, height: 844 };
  const anchor = toWorld(screen, startCamera(screen), { x: 171, y: 390 });
  const fingers = { x: 206, y: 461 };
  const zoomed = moveCamera(screen, anchor, fingers, 1.25);
  assert.deepEqual(toWorld(screen, zoomed, fingers), anchor);
  const edge = moveCamera(screen, anchor, { x: 5000, y: 8000 }, 1.25);
  assert.deepEqual(toWorld(screen, edge, { x: 0, y: 0 }), { x: 0, y: 0 });
  assert.equal(moveCamera(screen, anchor, fingers, .001).scale, overview(screen));
});

test("short landscape screens leave the far bank and both lily pads between the controls", () => {
  for (const [width, height] of [[568, 320], [667, 375], [844, 390], [932, 430]]) {
    const view = startCamera({ width, height });
    const y = point => height / 2 + (point - view.y) * view.scale;
    const goose = homes.goose;
    assert.ok(y(goose.y - goose.dy - goose.size * zooBounds("goose").bottom) >= 64);
    assert.ok(y(pads[0].y + homes.frog.size * zooBounds("frog").below) <= height - 72);
  }
});

test("a frog close-up includes both landings, even when selected in mid-air", () => {
  const size = homes.frog.size;
  const bounds = zooBounds("frog");
  for (const [width, height] of screens) {
    const view = animalCamera({ width, height }, "frog", { x: 1114, y: 685 });
    for (const pad of pads) {
      const x = width / 2 + (pad.x - view.x) * view.scale;
      const y = height / 2 + (pad.y - view.y) * view.scale;
      assert.ok(x + size * (bounds.left - .5) * view.scale > 0);
      assert.ok(x + size * (bounds.right - .5) * view.scale < width);
      assert.ok(y + size * bounds.below * view.scale < height - 72);
    }
  }
});

test("rotation recomputes the selected view and a second touch on the toolbar cancels a tap", t => {
  let resize, view, taps = 0;
  const field = Object.assign(new EventTarget(), {
    clientWidth: 844, clientHeight: 390, dataset: {},
    contains: node => node === field, setPointerCapture() {},
    querySelector: () => ({ style: {} }),
  });
  const doc = new EventTarget();
  const mocks = {
    document: doc, cancelAnimationFrame() {},
    ResizeObserver: class {
      constructor(fn) { resize = fn; }
      observe() {}
      disconnect() {}
    },
  };
  const originals = Object.keys(mocks).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  let camera;
  t.after(() => {
    camera?.dispose();
    for (const [key, old] of originals) {
      if (old) Object.defineProperty(globalThis, key, old);
      else delete globalThis[key];
    }
  });
  Object.assign(globalThis, mocks);
  camera = islandCamera(field, { matches: true }, next => { view = next; }, () => () => { taps++; });
  const lion = { x: homes.lion.x, y: homes.lion.y - 80 };
  camera.frame(screen => animalCamera(screen, "lion", lion));
  assert.ok(view.x < lion.x);
  field.clientWidth = 390;
  field.clientHeight = 844;
  resize();
  assert.equal(view.x, lion.x);
  const pointer = type => field.dispatchEvent(Object.assign(new Event(type), {
    clientX: 195, clientY: 422, pointerId: 1, button: 0, isPrimary: true,
  }));
  pointer("pointerdown");
  doc.dispatchEvent(new Event("pointerdown"));
  pointer("pointerup");
  assert.equal(taps, 0);
  pointer("pointerdown");
  pointer("pointerup");
  assert.equal(taps, 1);
});
