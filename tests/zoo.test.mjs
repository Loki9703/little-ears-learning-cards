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
const { animalProfiles, petLegs } = await vite.ssrLoadModule("/app/animalMotion.ts");
const { petGait, restingStride } = await vite.ssrLoadModule("/app/petGait.tsx");
const { zooActs, zooPose, sampleZooTrip, inAirOrWater, hopRoute } = await vite.ssrLoadModule("/app/zoo/motion.ts");
const { hitsTree, monkeyTree, planMonkeyTrip, sampleMonkeyTrip } = await vite.ssrLoadModule("/app/zoo/monkey.ts");
const { bearFrame } = await vite.ssrLoadModule("/app/animals/bearMotion.ts");
const { lambFrame } = await vite.ssrLoadModule("/app/animals/lambMotion.ts");
const { planSheepJump, takeOff, touchdown } = await vite.ssrLoadModule("/app/zoo/sheep.ts");
const { bindJoints } = await vite.ssrLoadModule("/app/animals/joints.ts");
const { bindZooFigure } = await vite.ssrLoadModule("/app/zoo/figure.ts");
const { billPoint, gooseOutline } = await vite.ssrLoadModule("/app/animals/gooseMotion.ts");
const { goosePlaylist, planGooseTrip, gooseStill, butterflyTarget } = await vite.ssrLoadModule("/app/zoo/goose.ts");
const { climbFrame, climbStride, trunkCenter } = await vite.ssrLoadModule("/app/animals/cubClimb.ts");
const { choices, cubHit, cubPlaylist, cubLandmarks, planCubTrip, sampleCubTrip } = await vite.ssrLoadModule("/app/zoo/cubs.ts");
const { monkeyFrame } = await vite.ssrLoadModule("/app/animals/monkeyMotion.ts");
const { zooBounds, birdCamera, zooCamera } = await vite.ssrLoadModule("/app/zoo/framing.ts");
const { createFlock, pondArea } = await vite.ssrLoadModule("/app/zoo/pond.ts");
const { duckDive, diveSeconds } = await vite.ssrLoadModule("/app/zoo/duckDive.ts");
const { nectarFlower } = await vite.ssrLoadModule("/app/zoo/garden.ts");
const { actionLabel, animalPlaylist, isTrick, playbook } = await vite.ssrLoadModule("/app/zoo/playbook.ts");
const { hitSpot, planNectar, planPlay, resizePlay, samplePlay, sceneSpots, playStill } = await vite.ssrLoadModule("/app/zoo/play.ts");
const { planTrip, nextStop, project, entrance, destinationAt } = await vite.ssrLoadModule("/app/valley/motion.ts");
const { default: AnimalZoo } = await vite.ssrLoadModule("/app/zoo/AnimalZoo.tsx");
const items = Object.keys(animalProfiles).map(name => ({ name, pinyin: "拼音", sound: "叫声", prompt: "小知识" }));
const slugs = Object.values(animalProfiles).map(p => p.slug);
const screens = [
  [320, 568, 122, 409], [390, 844, 123, 667], [667, 375, 67, 293],
  [1280, 720, 81, 592], [1007, 1008, 83, 884],
];
function zooView(slug, [width, height, ceiling, floor]) {
  return { width, height, ceiling, floor, bounds: zooBounds(slug), camera: slug === "bird" ? birdCamera : zooCamera };
}
const initial = { ...entrance, direction: -1 };
const center = { x: .5, depth: 1 };
const finite = v => Number.isFinite(v) || (v && typeof v === "object" && Object.values(v).every(finite));

test("the zoo exposes an illustrated card, sound, lesson and unique action for all 21 animals", () => {
  assert.equal(slugs.length, 21);
  assert.deepEqual(Object.keys(zooActs).sort(), [...slugs].sort());
  assert.equal(new Set(slugs.map(s => zooActs[s].label)).size, slugs.length);
  assert.equal(new Set(slugs.map(s => zooActs[s].habitat)).size, 9);
  for (const [index, slug] of slugs.entries()) {
    const html = renderToStaticMarkup(createElement(AnimalZoo, {
      items, index, speakerOn: true, lessonOn: true, playStage: null, player: { current: null },
    }));
    assert.ok(html.includes('data-animal="' + slug + '"'));
    assert.ok(html.includes(items[index].name + "的专属动作，" + zooActs[slug].label));
    assert.ok(html.includes("听" + items[index].name + "的名字和声音，再听小知识"));
    assert.ok(html.includes("点" + items[index].name + "听它打招呼。"));
    assert.match(html, /动物图鉴/);
    assert.match(html, /暂停探索/);
    assert.match(html, /class="flat-illustration/);
    assert.doesNotMatch(html, /拉近镜头|拉远镜头/);
    if (slug === "duck") {
      assert.equal(html.match(/data-species="duck"/g)?.length, 3);
      assert.equal(html.match(/data-duck-fish="" display="none"/g)?.length, 3);
      assert.match(html, /小鸭的专属动作，拍翅戏水/);
      assert.match(html, /小鸭的专属动作，潜水抓鱼/);
    } else assert.doesNotMatch(html, /潜水抓鱼|data-duck-fish/);
    if (slug === "goose") {
      assert.equal(html.match(/data-species="goose"/g)?.length, 1);
      assert.match(html, /大白鹅的专属动作，曲颈展翅/);
      assert.match(html, /点大白鹅，依次播放低头喝水、回头梳羽、蝴蝶来了、曲颈展翅/);
      assert.match(html, /点蝴蝶让它飞回鹅嘴上/);
      assert.match(html, /data-view="side"/);
      assert.doesNotMatch(html, /data-joint="scarf"/);
      for (const part of ["gooseNeck", "gooseEye", "gooseUpper", "gooseTail", "gooseFarWing", "wing", "bill"]) {
        assert.ok(html.includes('data-joint="' + part + '"'));
      }
    }
    if (slug === "cat") {
      assert.match(html, /data-blaze=""/);
      assert.match(html, /data-raised-paw=""/);
      assert.equal(html.match(/data-pupil=/g)?.length, 2);
      assert.equal(html.match(/data-leg=/g)?.length, 4);
      assert.match(html, /点小猫，依次播放伸懒腰、舔爪洗脸、钻纸箱、扑毛线球/);
    }
    if (slug === "monkey") {
      assert.equal(html.match(/data-monkey-limb=/g)?.length, 2);
      assert.equal(html.match(/data-monkey-palm=/g)?.length, 2);
      assert.match(html, /点树让小猴子爬上去/);
    }
    if (slug === "fish") {
      assert.equal(html.match(/data-joint="fishFin"/g)?.length, 2);
      assert.match(html, /data-joint="fishUpperTail"/);
      assert.match(html, /data-joint="fishLowerTail"/);
    }
    if (slug === "frog") {
      for (const part of ["frogThigh", "frogShin", "frogFoot", "frogArm", "frogPalm"]) {
        assert.equal(html.match(new RegExp('data-joint="' + part + '"', "g"))?.length, 2, part);
      }
    }
    if (slug === "bear" || slug === "panda") {
      assert.match(html, /的更多动作/);
      assert.doesNotMatch(html, /data-joint="scarf"/);
      assert.match(html, /data-cub="torso"/);
      assert.equal(html.match(/data-paw=/g)?.length, 4);
      assert.match(html, slug === "panda" ? /data-cub="bamboo" transform="[^"]*scale\(0\)"/ : /data-cub="honey"/);
    }
    assert.doesNotMatch(html, /NaN|undefined|恐龙图鉴/);
  }
});

test("only the bee is scaled down by a quarter, without shrinking the garden", () => {
  for (const screen of screens) {
    for (const slug of ["bee", "butterfly"]) {
      const view = zooView(slug, screen);
      const original = { ...view, bounds: { ...view.bounds, scale: 1 } };
      const before = project(original, entrance, true);
      const after = project(view, entrance, true);
      const ratio = slug === "bee" ? .75 : 1;
      assert.ok(Math.abs(after.bodyWidth / before.bodyWidth - ratio) < 1e-6);
      assert.ok(Math.abs(after.bodyHeight / before.bodyHeight - ratio) < 1e-6);
      for (const side of [-1, 1]) {
        assert.ok(Math.abs(nectarFlower(view, side).radius - before.size * .114) < .001);
      }
    }
  }
});

test("garden visits reach both visible flower beds and leave manual flight unrestricted", () => {
  assert.deepEqual(slugs.filter(s => zooActs[s].habitat === "garden").sort(), ["bee", "butterfly"]);
  for (const slug of ["bee", "butterfly"]) {
    for (const screen of screens) {
      const view = zooView(slug, screen);
      for (const side of [-1, 1]) {
        const from = { ...initial, x: side < 0 ? .7 : .3 };
        const visit = planTrip(zooActs[slug], true, view, from, "perform", center, false);
        const { x, y, radius } = nectarFlower(view, side);
        assert.equal(visit.to.direction, side);
        assert.ok(x - radius > 0 && x + radius < view.width);
        assert.ok(y - radius > view.ceiling && y + radius < view.floor);
        const step = sampleZooTrip(slug, visit, visit.duration * (slug === "bee" ? .76 : 1));
        const pose = project(view, step.point, true);
        if (slug === "bee") {
          // At full tilt the bee's mouth touches the top petals.
          assert.ok(Math.abs(pose.cx + side * .31 * pose.size - x) < .01);
          assert.ok(Math.abs(pose.base - .15 * pose.size - (y - radius)) < radius * .3);
        } else {
          assert.ok(Math.abs(pose.cx - x) < pose.size * .3 && pose.base < y);
        }
        const tap = destinationAt(view, .45, .5, true);
        const walk = planTrip(zooActs[slug], true, view, step.point, "walk", tap, false);
        const arrival = project(view, sampleZooTrip(slug, walk, walk.duration).point, true);
        assert.equal(arrival.size, pose.size);
        assert.ok(Math.abs(arrival.cx - view.width * .45) < .01);
        assert.ok(Math.abs(arrival.top + arrival.bodyHeight / 2 - view.height * .5) < .01);
      }
    }
  }
});

test("manual and autonomous performances have identical timing and distinct joint sequences", () => {
  const sequences = new Set();
  for (const slug of slugs) {
    const act = zooActs[slug];
    const run = auto => planTrip(act, inAirOrWater(slug), zooView(slug, screens[1]), initial, "perform", center, auto);
    const manual = run(false), auto = run(true);
    assert.deepEqual({ ...manual, auto: true }, auto);
    const sequence = [];
    for (let i = 0; i <= 64; i++) {
      const step = sampleZooTrip(slug, manual, manual.duration * i / 64);
      const pose = zooPose(slug, 0, step, 0);
      assert.ok(finite(pose), slug);
      sequence.push([pose.head, pose.headLift, pose.wings, pose.mouth, pose.tail, pose.lean,
        pose.pawTap, pose.travelY, pose.crouch, pose.rise].map(n => Math.round(n * 1000)));
    }
    assert.ok(sequence.some(s => s.join() !== sequence[0].join()), slug);
    assert.equal(zooPose(slug, 0, null, 0).mouth, 0);
    assert.ok(zooPose(slug, 0, null, 0, .2).mouth > 0);
    sequences.add(JSON.stringify(sequence));
  }
  assert.equal(sequences.size, slugs.length);
});

test("single zoo animals explore both sides, stay clear of controls and return on a tap", () => {
  for (const screen of screens) {
    for (const slug of slugs) {
      if (slug === "duck") continue;
      const view = zooView(slug, screen);
      const fly = inAirOrWater(slug);
      const entry = project(view, initial, fly);
      const trip = (from, kind, target) => planTrip(zooActs[slug], fly, view, from, kind, target, kind !== "call");
      let start = initial;
      const stops = [];
      for (let i = 0; i < 3; i++) {
        const walk = trip(start, "walk", nextStop(start, i, .7));
        for (const journey of [walk, trip(walk.to, "perform", center)]) {
          for (let n = 0; n <= 48; n++) {
            const { point } = sampleZooTrip(slug, journey, n / 48 * journey.duration);
            const frame = project(view, point, fly);
            assert.equal(frame.size, entry.size, slug);
            assert.ok(frame.left >= 0 && frame.left + frame.bodyWidth <= view.width, slug);
            assert.ok(frame.top >= view.ceiling - .01, slug);
            assert.ok(frame.base + view.bounds.below * frame.size <= view.floor + .01, slug);
          }
        }
        const mid = sampleZooTrip(slug, walk, walk.duration / 2).point;
        const call = trip(mid, "call", center);
        assert.deepEqual(project(view, call.from, fly), project(view, mid, fly));
        assert.equal(call.to.depth, 1);
        assert.equal(call.to.x, .5);
        const close = project(view, call.to, fly);
        assert.equal(close.size, entry.size, slug);
        assert.ok(close.base + view.bounds.below * close.size <= view.floor + .01, slug);
        stops.push(walk.to.x);
        start = walk.to;
      }
      assert.ok(stops[0] < .35 && stops[1] > .65 && stops[2] === .5, slug);
    }
  }
});

test("each walking animal plants its feet through acceleration, cruise and braking in both axes", () => {
  const walkers = slugs.filter(slug => zooActs[slug].gait);
  assert.equal(walkers.length, 13);
  for (const slug of walkers) for (const [dx, dy] of [[.53, .68], [-.53, 0], [0, -.7], [-.02, .015]]) {
    const view = zooView(slug, screens[3]);
    const from = { x: .5 - dx / 2, depth: .5 - dy / 2, direction: -1 };
    const target = { x: from.x + dx, depth: from.depth + dy };
    const trip = planTrip(zooActs[slug], false, view, from, dx === 0 ? "call" : "walk", target, false);
    const count = ["monkey", "rooster"].includes(slug) ? 2 : 4;
    const raised = new Set(), previous = [];
    const frames = trip.cycles * 64;
    if (dx > 0) {
      const turning = sampleZooTrip(slug, trip, .2);
      assert.equal(turning.point.direction, 1);
      assert.equal(turning.walking, 0);
      assert.equal(turning.point.x, trip.from.x);
    }
    for (let i = 0; i <= frames; i++) {
      const step = sampleZooTrip(slug, trip, trip.duration * (i / frames));
      const { feet } = step.footfalls;
      const { cx, base, size } = project(view, step.point, false);
      assert.equal(feet.length, count, slug);
      assert.ok(feet.filter(f => !f.lift).length >= count / 2, slug);
      feet.forEach((f, k) => {
        const x = cx + f.x * size / 128, y = base + f.y * size / 128;
        if (i === 0 || i === frames) assert.ok(Math.hypot(f.x, f.y, f.lift, f.roll) < 1e-8, slug);
        if (f.lift) raised.add(k);
        else if (previous[k]) {
          assert.ok(Math.hypot(x - previous[k].x, y - previous[k].y) < 1e-8, slug + " foot " + k);
          assert.ok(f.roll === 0);
        }
        previous[k] = f.lift ? null : { x, y };
      });
    }
    assert.equal(raised.size, count, slug);
    assert.deepEqual(project(view, trip.to, false), project(view, target, false));
  }
});

test("projected paws stay put while the pets stand up, the monkey steps in and cubs sway", () => {
  const translation = s => s.match(/translate\(([^)]+)\)/)[1].split(" ").map(Number);
  for (const slug of ["dog", "cat", "bear", "panda", "monkey", "sheep"]) for (const direction of [-1, 1]) {
    const view = zooView(slug, screens[3]);
    const trip = planTrip(zooActs[slug], false, view, { ...initial, direction }, "walk",
      { x: .5 + .32 * direction, depth: .11 }, false);
    const previous = [];
    for (let frame = 0; frame <= 150; frame++) {
      const time = trip.duration * frame / 150;
      const step = sampleZooTrip(slug, trip, time);
      const pose = zooPose(slug, time, step, direction > 0 ? 1 : 0);
      const { cx, base, size } = project(view, step.point, false);
      const paws = () => {
        if (slug === "monkey") return monkeyFrame(pose).limbs.map(l => translation(l.toe));
        if (slug === "sheep") {
          const { legs } = lambFrame(pose);
          return [1, 0, 3, 2].map(k => [legs[k].hoof.x, legs[k].hoof.y]);
        }
        if (slug === "bear" || slug === "panda") return bearFrame(pose, slug === "panda").limbs.map(l => [l.paw.x, l.paw.y]);
        const sit = slug === "cat" ? (1 - Math.abs(pose.gaze)) ** 2 : 0;
        return petGait(slug, { ...pose, sit }, restingStride).limbs.map(l => translation(l.paw));
      };
      const mirror = slug === "monkey" || slug === "sheep" ? -direction : 1;
      paws().forEach(([u, v], i) => {
        const x = cx + mirror * u * size / 128, y = base + v * size / 128;
        if (step.footfalls.feet[i].lift) previous[i] = null;
        else {
          if (previous[i]) assert.ok(Math.hypot(x - previous[i].x, y - previous[i].y) < 1e-6, slug + " paw " + i);
          previous[i] = { x, y };
        }
      });
    }
  }
});

test("a second tap blends the current hoof positions into the next walk and resets the joints at rest", () => {
  const view = zooView("horse", screens[3]);
  const profile = { getAttribute: () => "side", setAttribute() {} };
  const shin = { setAttribute(key, value) { this[key] = value; } };
  const hoof = { ...shin };
  const group = { children: [shin, hoof], dataset: { walkLeg: "1", length: "38", offset: "-2", upper: "8", lower: "4" } };
  const figure = bindZooFigure({
    getAttribute: () => "horse", querySelector: () => profile,
    querySelectorAll: selector => selector === "[data-walk-leg]" ? [group] : [],
  }, "horse");
  const trip = planTrip(zooActs.horse, false, view, initial, "walk", { x: .22, depth: .5 }, false);
  const step = sampleZooTrip("horse", trip, trip.duration * .53);
  figure.draw(1, step, step.point);
  const moving = hoof.transform;
  const change = planTrip(zooActs.horse, false, view, step.point, "walk", { x: .9, depth: .2 }, false);
  const next = sampleZooTrip("horse", change, 0);
  figure.draw(1, next, next.point);
  assert.equal(hoof.transform, moving);
  figure.draw(1.2, null, next.point);
  assert.equal(hoof.transform, "translate(-2 38) rotate(0)");
  assert.notEqual(hoof.transform, moving);
  assert.doesNotMatch(shin.d, /NaN|Infinity/);
});

test("rabbit moves only in flight, gathering its feet before landing", () => {
  const view = zooView("rabbit", screens[1]);
  for (const kind of ["walk", "call", "perform"]) {
    const trip = planTrip(zooActs.rabbit, false, view, initial, kind, { x: .24, depth: .15 }, false);
    let previous = null, jumps = 0, tucked = false;
    for (let i = 0; i <= 240; i++) {
      const step = sampleZooTrip("rabbit", trip, trip.duration * i / 240);
      const pose = zooPose("rabbit", 0, step, 0);
      if (previous && !previous.walking && !step.walking) assert.deepEqual(step.point, previous.point);
      if (previous && !previous.walking && step.walking) jumps++;
      if (pose.pawTap > .9 && pose.travelY < -.07) tucked = true;
      if (!step.walking) assert.ok(pose.travelY === 0);
      previous = step;
    }
    assert.ok(tucked && jumps > 0);
    assert.ok(Math.abs(previous.point.x - trip.to.x) < 1e-8);
  }
});

test("the lamb springs from planted rear hooves, clears the fixed hurdle both ways and lands forefeet first", () => {
  const act = zooActs.sheep;
  for (const screen of screens) for (const direction of [-1, 1]) {
    const view = zooView("sheep", screen);
    const start = { ...initial, direction, depth: 0 };
    const trip = planSheepJump(act, view, start, false);
    const auto = planSheepJump(act, view, start, true);
    assert.deepEqual(auto, { ...trip, auto: true, runIn: { ...trip.runIn, auto: true } });
    const level = project(view, trip.to, false);
    const sample = t => {
      const step = sampleZooTrip("sheep", trip, trip.runIn.duration + t * act.seconds);
      const pose = zooPose("sheep", 0, step, direction === 1 ? 1 : 0);
      const box = project(view, step.point, false);
      assert.equal(box.base, level.base);
      assert.equal(box.size, level.size);
      assert.ok(box.top + pose.travelY * box.size >= view.ceiling);
      // Mirror back to the left-facing drawing, with the hurdle at x=0.
      const center = (view.width / 2 - box.cx) * direction * 128 / box.size;
      const legs = lambFrame(pose).legs.map(({ hoof, roll }) => ({
        x: center + hoof.x - 64, y: 119 - hoof.y - 128 * pose.travelY, angle: roll * Math.PI / 180,
      }));
      return { center, legs, pose };
    };
    const startLegs = sample(0).legs, endLegs = sample(1).legs;
    for (const i of [1, 3]) assert.ok(Math.abs(startLegs[i].x - sample(takeOff).legs[i].x) < .001);
    for (const i of [0, 2]) assert.ok(Math.abs(endLegs[i].x - sample(touchdown + .02).legs[i].x) < .001);
    assert.ok(sample(takeOff).legs[2].y > 20 && sample(takeOff).legs[3].y === 7);
    assert.ok(sample(touchdown).legs[2].y < 8 && sample(touchdown).legs[3].y > 18);
    assert.ok(sample(.225).pose.crouch > .95 && sample(.75).pose.crouch > .95);
    assert.ok(Math.abs(sample(.5).center) < .001);
    const crossed = new Set();
    for (let frame = 0; frame <= 120; frame++) {
      const { legs, pose } = sample(frame / 120);
      const flight = Math.max(0, Math.min(1, (frame / 120 - takeOff) / (touchdown - takeOff)));
      assert.ok(Math.abs(-128 * pose.travelY - 136 * flight * (1 - flight)) < .001);
      legs.forEach(({ x, y, angle }, index) => {
        // Check the rotated hoof's toe and heel against the rail and pointed caps.
        for (const [dx, dy] of [[-8,5], [-6,7], [4,7], [5,5]]) {
          const tip = x + dx * Math.cos(angle) - dy * Math.sin(angle);
          const height = y - dx * Math.sin(angle) - dy * Math.cos(angle);
          if (Math.abs(tip) <= 15) {
            crossed.add(index);
            assert.ok(height > 20.5 + tip * .4);
          }
          const post = Math.abs(Math.abs(tip) - 15);
          if (post < 4) assert.ok(height > 25 + Math.sign(tip) * 6 - post);
        }
      });
    }
    assert.equal(crossed.size, 4);
    assert.equal(planSheepJump(act, view, trip.to, false).runIn.duration, 0);
  }
});

test("portrait framing keeps each animal readable and the same size at every tap", () => {
  // Painted widths in the 128-unit drawings, excluding clipped and hidden paths.
  const widths = {
    dog: 110, cat: 119.25, goose: 124, cow: 120, sheep: 126, bird: 126, rooster: 122, pig: 127,
    horse: 123, frog: 129, elephant: 125, lion: 122, rabbit: 90, turtle: 125, fish: 120,
    monkey: 123, bear: 105, panda: 107, butterfly: 124, bee: 121,
  };
  for (const slug of slugs) {
    if (slug === "duck") continue;
    const view = zooView(slug, screens[1]);
    const fly = inAirOrWater(slug);
    const entry = project(view, entrance, fly);
    const fraction = entry.size * widths[slug] / 128 / view.width;
    const readable = slug === "bee" ? fraction >= .18 && fraction <= .20 : fraction >= .21 && fraction <= .26;
    assert.ok(readable, slug + " width " + fraction);
    const left = project(view, { x: 0, depth: .5 }, fly);
    const right = project(view, { x: 1, depth: .5 }, fly);
    assert.ok(right.cx - left.cx >= .70 * view.width, slug);
    for (const x of [0, .32, .5, .62, 1]) for (const y of [0, .5, .6, 1]) {
      const tap = destinationAt(view, x, y, fly);
      const frame = project(view, tap, fly);
      assert.equal(frame.bodyWidth, entry.bodyWidth, slug);
      assert.equal(frame.bodyHeight, entry.bodyHeight, slug);
      if (tap.depth > 0 && tap.depth < 1) {
        assert.ok(Math.abs(frame.base - (fly ? frame.bodyHeight / 2 : 0) - y * view.height) < .01, slug);
      }
    }
  }
});

test("phones, preview panes and tablets keep the same portrait framing", () => {
  for (const screen of [[320, 568, 121, 465], [390, 844, 121, 741], [430, 932, 121, 829],
    [718, 1021, 123, 889], [768, 1024, 90, 890]]) {
    for (const slug of ["cat", "dog"]) {
      const view = zooView(slug, screen);
      assert.ok(Math.abs(project(view, entrance, false).bodyWidth / view.width - .26) < 1e-6);
    }
    const pond = pondArea(zooView("duck", screen));
    assert.ok(Math.abs(pond.size / screen[0] - .19) < 1e-6);
  }
});

test("the frog crouches, kicks in flight and folds before landing on each lily pad", () => {
  for (const screen of screens) {
    const view = zooView("frog", screen);
    const act = zooActs.frog;
    for (const [kind, auto] of [["walk", false], ["walk", true], ["perform", false], ["perform", true], ["call", false]]) {
      const target = kind === "call" ? center : destinationAt(view, .04, .15, false);
      const trip = planTrip(act, false, view, initial, kind, target, auto);
      const { count } = hopRoute("frog", trip, 0);
      if (kind === "perform") assert.equal(count, 2);
      const [start, end] = kind === "perform" ? act.travel : [0, 1];
      const sample = phase => {
        const elapsed = trip.duration * (start + (end - start) * phase / count);
        const step = sampleZooTrip("frog", trip, elapsed);
        return { box: project(view, step.point, false), pose: zooPose("frog", elapsed, step, 0) };
      };
      for (let i = 0; i < count; i++) {
        const ready = sample(i + .15), peak = sample(i + .46), land = sample(i + .83);
        assert.ok(ready.pose.crouch > .9 && ready.pose.stretch === 0);
        assert.deepEqual(ready.box, sample(i + .01).box);
        assert.ok(peak.pose.stretch > .99 && peak.pose.travelY < -.36);
        assert.ok(peak.box.top + peak.pose.travelY * peak.box.size >= view.ceiling);
        assert.equal(peak.box.size, ready.box.size);
        assert.ok(land.pose.stretch === 0 && land.pose.crouch > .65 && land.pose.travelY === 0);
        assert.deepEqual(land.box, sample(i + .99).box);
      }
      const final = sample(count).box, expected = project(view, trip.to, false);
      assert.ok(Math.hypot(final.cx - expected.cx, final.base - expected.base) < .01);
    }
  }
});

test("the monkey walks to the trunk, climbs to the branch and comes down before walking away", () => {
  const act = zooActs.monkey;
  assert.equal(animalProfiles.小猴子.gait, "walk");
  for (const screen of screens) {
    const view = zooView("monkey", screen);
    const { branch, left, height, u } = monkeyTree(view);
    assert.ok(hitsTree(view, left + 11 * u, branch + height * u / 2));
    assert.ok(hitsTree(view, left + 83 * u, branch));
    assert.ok(!hitsTree(view, view.width * .8, view.floor));
    const up = planMonkeyTrip(act, view, initial, "perform", center, false);
    const frame = (route, seconds) => {
      const step = sampleMonkeyTrip(act, view, route.from, route, seconds);
      const pose = zooPose("monkey", seconds, step, 0);
      const box = project(view, step.point, false);
      const y = box.base + pose.travelY * box.size;
      assert.equal(box.size, u * 128);
      assert.ok(y - box.bodyHeight >= view.ceiling && y <= view.floor);
      return { pose, point: step.point, y };
    };
    const walk = Array.from({ length: 51 }, (_, i) => frame(up, up.walk.duration * i / 51).pose);
    assert.ok(walk.some(p => p.footAY < -.03 && p.footBY === 0));
    assert.ok(walk.some(p => p.footBY < -.03 && p.footAY === 0));
    const halfway = frame(up, up.walk.duration + up.grab + up.climb / 2);
    assert.equal(halfway.pose.stretch, 1);
    assert.ok(Math.abs(halfway.y - branch - height * u / 2) < .01);
    const perch = frame(up, up.duration);
    assert.ok(Math.abs(perch.y - branch) < .01);
    assert.equal(perch.pose.pawTap, 1);
    for (const from of [halfway, perch]) {
      for (const kind of ["walk", "call"]) {
        const target = kind === "walk" ? { x: .72, depth: .77 } : center;
        const down = planMonkeyTrip(act, view, from.point, kind, target, kind === "walk");
        assert.ok(Math.abs(frame(down, 0).y - from.y) < .01);
        const descending = frame(down, down.grab + down.climb / 2);
        assert.ok(descending.y > from.y);
        assert.equal(descending.point.x, up.to.x);
        const finish = frame(down, down.duration);
        assert.ok(Math.abs(finish.point.x - target.x) < .001);
        assert.ok(Math.abs(finish.point.depth - target.depth) < .001);
        assert.equal(finish.pose.stretch, 0);
      }
    }
    const rest = sampleMonkeyTrip(act, view, up.to, null, 0);
    assert.equal(rest.tree.lift, height);
    assert.equal(rest.tree.fruit, 1);
  }
});

test("climbing hands alternate and one always stays planted on the trunk", () => {
  const view = zooView("monkey", screens[1]), act = zooActs.monkey;
  const up = planMonkeyTrip(act, view, initial, "perform", center, true);
  const hands = progress => {
    const seconds = up.walk.duration + up.grab + progress * up.climb;
    const step = sampleMonkeyTrip(act, view, initial, up, seconds);
    const pose = zooPose("monkey", seconds, step, 0);
    return monkeyFrame(pose).limbs.map(({ palm }) => {
      const [x, y] = palm.match(/translate\(([^)]+)\)/)[1].split(" ").map(Number);
      return { x, y: y - step.tree.lift };
    });
  };
  const holds = new Set();
  for (let i = 1; i < 100; i++) {
    const a = hands(i / 100), b = hands(i / 100 + .0001);
    const planted = a.map(({ x, y }, n) => Math.hypot(x - b[n].x, y - b[n].y) < 1e-6);
    assert.ok(planted.some(Boolean));
    if (planted[0] !== planted[1]) holds.add(planted.indexOf(true));
  }
  assert.equal(holds.size, 2);
});

test("the monkey keeps its hold through a pause, resize and reversal", () => {
  const act = zooActs.monkey, portrait = zooView("monkey", screens[1]), landscape = zooView("monkey", screens[2]);
  const trip = planMonkeyTrip(act, portrait, initial, "perform", center, true);
  let point = initial;
  const start = trip.walk.duration + trip.grab;
  for (let i = 0; i <= 30; i++) {
    const climbing = sampleMonkeyTrip(act, portrait, point, trip, start + i / 50 * trip.climb);
    point = climbing.point;
    assert.ok(Math.abs(point.height - i / 50) < .001);
  }
  const paused = sampleMonkeyTrip(act, landscape, point, null, 0);
  assert.equal(paused.tree.grip, 1);
  assert.ok(Math.abs(paused.tree.lift / monkeyTree(landscape).height - .6) < .001);
  const down = planMonkeyTrip(act, landscape, point, "walk", center, false);
  const reverse = sampleMonkeyTrip(act, landscape, point, down, 0);
  assert.deepEqual(reverse.tree, paused.tree);
  const halfway = sampleMonkeyTrip(act, landscape, point, down, down.grab + down.climb / 2);
  const restart = planMonkeyTrip(act, landscape, halfway.point, "perform", center, false);
  assert.equal(restart.walk.duration, 0);
  assert.deepEqual(sampleMonkeyTrip(act, landscape, halfway.point, restart, 0).tree, halfway.tree);
});

test("the bird stays above the treetops on low taps, recall and dives", () => {
  assert.equal(zooActs.bird.habitat, "sky");
  for (const screen of [...screens, [722, 1000, 117, 852]]) {
    const view = zooView("bird", screen);
    const low = destinationAt(view, .01, .99, true);
    const high = destinationAt(view, .96, .01, true);
    assert.ok(high.depth < .01 && low.depth > .99);
    let start = initial;
    for (const [kind, target] of [["walk", low], ["walk", high], ["call", center], ["perform", center]]) {
      const trip = planTrip(zooActs.bird, true, view, start, kind, target, false);
      for (let i = 0; i <= 100; i++) {
        const time = i / 100 * trip.duration;
        const step = sampleZooTrip("bird", trip, time);
        const pose = zooPose("bird", time, step, 0);
        const frame = project(view, step.point, true);
        assert.ok(frame.top >= view.ceiling - .01);
        assert.ok(frame.base + Math.max(0, pose.travelY) * frame.size < view.height * .71);
        assert.ok(pose.feet === 0 && pose.footAY === 0 && pose.footBX === 0 && pose.footBY === 0);
        if (kind === "perform" && i === 31) assert.ok(step.point.depth < .1);
        if (kind === "perform" && i === 65) assert.ok(step.point.depth > .85);
      }
      start = trip.to;
    }
  }
});

test("the goose bows, stretches and spreads both wings while staying on the water", () => {
  assert.equal(zooActs.goose.habitat, "pond");
  assert.equal(inAirOrWater("goose"), false);
  const view = zooView("goose", screens[1]);
  const trip = planTrip(zooActs.goose, false, view, initial, "perform", center, false);
  const pose = t => zooPose("goose", 0, sampleZooTrip("goose", trip, trip.duration * t), 0);
  assert.ok(pose(.15).headLift < -.05);
  assert.ok(pose(.49).headLift > .03 && pose(.49).stretch > .95);
  assert.ok(pose(.49).wings < pose(.39).wings - .2);
  for (let i = 0; i <= 100; i++) {
    const p = pose(i / 100);
    assert.ok(p.lean === 0 && Math.abs(p.travelY) < .03);
    assert.ok(p.headLift * 160 - p.travelY * 128 < view.bounds.above * 128);
  }
  assert.equal(pose(1).stretch, 0);
  const bill = time => zooPose("goose", 0, null, 0, time).mouth;
  for (const call of [.2, .55, 1.25, 1.95]) assert.ok(bill(call) > .9);
  for (const pause of [0, .43, .95, 1.65, 2.3]) assert.equal(bill(pause), 0);
});

test("the goose redraws its neck and bill when bowing or turning, without moving the waterline", () => {
  const paths = {};
  const draw = bindJoints({
    getAttribute: () => "goose",
    querySelector: () => null,
    querySelectorAll: () => ["gooseNeck", "gooseUpper"].map(part => ({
      localName: "path",
      getAttribute: key => key === "data-joint" ? part : null,
      setAttribute(key, d) {
        assert.equal(key, "d");
        assert.doesNotMatch(d, /NaN|undefined|Infinity/);
        paths[part] = d;
      },
    })),
  });
  const rest = zooPose("goose", 0, null, 0);
  draw(rest);
  const { gooseNeck, gooseUpper } = paths;
  draw({ ...rest, headLift: -.06 });
  assert.notEqual(paths.gooseNeck, gooseNeck);
  assert.equal(paths.gooseUpper, gooseUpper);
  draw({ ...rest, turn: .5 });
  assert.notEqual(paths.gooseUpper, gooseUpper);
  for (const turn of [0, .25, .5, .75, 1]) {
    draw({ ...rest, turn, headLift: .04 });
    const ys = paths.gooseNeck.slice(1, -1).split(/[ C]/).filter((_, i) => i % 2).map(Number);
    assert.equal(Math.max(...ys), 109);
  }
});

test("tapping the goose cycles through four gestures and idle play leaves the butterfly for the child", () => {
  const choose = goosePlaylist();
  const actions = ["drink", "preen", "butterfly", "spread"];
  assert.deepEqual(Array.from({ length: 8 }, () => choose("tap")), [...actions, ...actions]);
  const idle = Array.from({ length: 6 }, () => choose("auto"));
  assert.deepEqual(new Set(idle), new Set(["drink", "preen", "spread"]));
  const next = goosePlaylist();
  assert.equal(next("tap"), "drink");
  assert.equal(next("auto"), "preen");
  assert.equal(next("tap"), "butterfly");
  assert.equal(next("butterfly"), "butterfly");
  assert.equal(next("tap"), "spread");
  assert.equal(next("tap"), "drink");
});

test("the bill touches water, lifts to swallow and turns over the wing while the breast stays afloat", () => {
  const at = (action, t) => {
    const trip = planGooseTrip(initial, action, false);
    const step = sampleZooTrip("goose", trip, t * trip.duration);
    return zooPose("goose", 0, step, 0);
  };
  const tip = billPoint(at("drink", .4).goose, -31, 7);
  assert.ok(tip.y >= 104 && tip.y < 107);
  assert.ok(billPoint(at("drink", .84).goose, -31, 7).y < 6);
  const preen = at("preen", .41);
  assert.equal(preen.turn, 0);
  assert.equal(preen.goose.turn, 1);
  const touch = billPoint(preen.goose, -31, 7);
  assert.ok(touch.x > 75 && touch.x < 96 && touch.y > 55 && touch.y < 67);
  for (const action of ["drink", "preen", "butterfly"]) {
    const trip = planGooseTrip(initial, action, false);
    assert.equal(sampleZooTrip("goose", trip, gooseStill(trip)).goose.action, action);
    assert.equal(at(action, 0).goose, undefined);
    assert.equal(at(action, 1).goose, undefined);
    for (let i = 1; i < 100; i++) {
      const pose = at(action, i / 100);
      assert.ok(pose.lean === 0 && Math.abs(pose.travelY) < .013);
      assert.doesNotMatch(pose.goose.neck, /NaN|undefined|Infinity/);
      assert.ok(pose.goose.neck.includes("95 64 104 71 116 71 114 94 95 109 65 109"));
    }
    assert.equal(at(action, .001).goose.neck, gooseOutline());
  }
});

test("the butterfly remains tappable on both sides, and a tap mid-flight brings it back from that spot", () => {
  for (const screen of screens) {
    const view = zooView("goose", screen);
    for (const x of [0, .5, 1]) {
      const position = { ...initial, x, depth: 0, direction: x === 1 ? 1 : -1 };
      const trip = planGooseTrip(position, "butterfly", false);
      const box = project(view, trip.to, false);
      const mirror = -trip.to.direction;
      const visit = (journey, time) => sampleZooTrip("goose", journey, time).goose?.visitor;
      const target = v => butterflyTarget(v, box.cx, box.base - box.size * .012, box.size, mirror);
      assert.equal(target(visit(trip, 0)), null);
      assert.equal(target(visit(trip, trip.duration)), null);
      for (let i = 0; i < 100; i++) {
        const dot = target(visit(trip, trip.duration * i / 100));
        if (!dot) continue;
        assert.ok(dot.x > 0 && dot.x < view.width && dot.y > view.ceiling && dot.radius >= 24);
      }
      const landed = visit(trip, gooseStill(trip));
      assert.equal(Math.sign(target(landed).x - box.cx), trip.to.direction);
      let current = visit(trip, trip.duration - .69);
      for (let i = 0; i < 6; i++) {
        const follow = planGooseTrip(trip.to, "butterfly", false, current);
        assert.deepEqual(visit(follow, 0), current);
        current = visit(follow, .55);
        assert.ok(target(current).y > view.ceiling && current.x >= -54);
        const returned = visit(follow, gooseStill(follow));
        assert.ok(Math.abs(returned.x - landed.x) < 2 && Math.abs(returned.y - landed.y) < 4);
      }
    }
  }
});

function checkPond(flock, area, gap) {
  assert.equal(flock.size, area.size);
  for (const [i, duck] of flock.ducks.entries()) {
    assert.ok(duck.x >= area.left && duck.x <= area.right);
    assert.ok(duck.y >= area.top && duck.y <= area.bottom);
    for (const other of flock.ducks.slice(i + 1)) {
      const separation = Math.hypot(duck.x - other.x, duck.y - other.y) / area.size;
      assert.ok(separation >= gap, "duck spacing " + separation);
    }
  }
}

test("the other twenty animals have four distinct taps each and 53 new moves", () => {
  assert.deepEqual(Object.keys(playbook).sort(), slugs.filter(s => s !== "goose").sort());
  let extra = 0;
  for (const [slug, { taps, prop, response }] of Object.entries(playbook)) {
    const next = animalPlaylist(slug);
    assert.deepEqual(Array.from({ length: 8 }, () => next("tap")), [...taps, ...taps]);
    assert.equal(new Set(taps.map(a => actionLabel(slug, a))).size, 4);
    assert.ok(prop && actionLabel(slug, response));
    assert.equal(next(response), response);
    assert.notEqual(next("tap"), response);
    const idle = next("auto");
    assert.notEqual(next("tap"), idle);
    extra += taps.filter(a => isTrick(a) || a === "line" || a === "forage").length;
  }
  assert.equal(extra, 53);
});

test("each play target can be tapped in portrait and landscape within the field", () => {
  for (const slug of Object.keys(playbook)) for (const screen of screens) {
    const view = zooView(slug, screen);
    const targets = slug === "duck" ? [createFlock(view).lotus] : sceneSpots(slug, view);
    assert.equal(targets.length, slug === "bee" ? 3 : ["frog", "butterfly"].includes(slug) ? 2 : 1, slug);
    for (const [index, { x, y }] of targets.entries()) {
      assert.ok(x > 0 && x < view.width && y > view.ceiling && y < view.floor, slug + " " + screen);
      assert.deepEqual(hitSpot(targets, x + 8, y - 6), { index }, slug);
    }
  }
});

test("tricks stay at the card's original scale and end at a valid destination", () => {
  for (const [slug, card] of Object.entries(playbook)) {
    for (const trick of new Set([...card.taps, card.response].filter(isTrick))) for (const screen of screens) {
      const view = zooView(slug, screen), air = inAirOrWater(slug);
      const start = project(view, initial, air);
      const trip = planPlay(slug, view, initial, trick, false);
      const still = samplePlay(slug, view, trip, playStill(trip));
      assert.ok(still.t > 0 && still.t < 1, trick);
      for (let n = 0; n <= 30; n++) {
        const elapsed = trip.duration * n / 30;
        const s = samplePlay(slug, view, trip, elapsed);
        const pose = zooPose(slug, elapsed, s, s.point.direction === 1 ? 1 : 0);
        assert.ok(Object.values(pose).every(v => typeof v !== "number" || Number.isFinite(v)), trick);
        const b = project(view, s.point, air);
        assert.equal(b.size, start.size, trick);
        assert.ok(b.left >= 0 && b.left + b.bodyWidth <= view.width && b.base <= view.floor, trick);
        if (n === 30) {
          const end = project(view, trip.to, air);
          assert.ok(Math.hypot(b.cx - end.cx, b.base - end.base) < .01, trick);
        }
      }
    }
  }
});

test("both edges of the kitten's wide box respond without capturing adjacent ground taps", () => {
  for (const screen of screens) {
    const view = zooView("cat", screen);
    const targets = sceneSpots("cat", view);
    const [{ x, y, stop }] = targets;
    const u = project(view, stop, false).size / 128;
    for (const side of [-1, 1]) {
      assert.deepEqual(hitSpot(targets, x + side * 49 * u, y + 12 * u), { index: 0 });
      assert.deepEqual(hitSpot(targets, x + side * 57 * u, y - 18 * u), { index: 0 });
    }
    assert.equal(hitSpot(targets, x, y + 32 * u), undefined);
  }
});

test("the seated kitten closes its eyes and sweeps one paw from mouth to cheek on either side", () => {
  const view = zooView("cat", screens[1]);
  for (const direction of [-1, 1]) {
    const trip = planPlay("cat", view, { ...initial, direction }, "groom", false);
    const sample = t => {
      const elapsed = trip.approach.duration + trip.seconds * t;
      const pose = zooPose("cat", elapsed, samplePlay("cat", view, trip, elapsed), direction === 1 ? 1 : 0);
      assert.equal(pose.blink, 1);
      const { limbs, nearSide } = petGait("cat", { ...pose, sit: 1 }, restingStride);
      const paw = side => limbs[petLegs.findIndex(leg => !leg.hind && leg.side === side)].paw;
      const [x, y] = paw(nearSide).match(/translate\(([^)]+)\)/)[1].split(" ").map(Number);
      return { x, y, planted: paw(-nearSide) };
    };
    const cheek = sample(1 / 4), mouth = sample(5 / 12);
    assert.equal(cheek.planted, mouth.planted);
    assert.ok(cheek.y < mouth.y && (mouth.x - cheek.x) * direction > 3);
  }
});

test("the bee reaches both flower heads even when approaching from the same edge", () => {
  for (const screen of screens) for (const side of [-1, 1]) {
    const view = zooView("bee", screen);
    const flower = nectarFlower(view, side);
    assert.equal(hitSpot(sceneSpots("bee", view), flower.x, flower.y).index, side === -1 ? 1 : 2);
    for (const x of [0, .5, 1]) {
      const trip = planNectar(view, { ...initial, x }, side);
      const step = sampleZooTrip("bee", trip, trip.duration * .76);
      const box = project(view, step.point, true);
      assert.equal(step.point.direction, side);
      assert.ok(Math.abs(box.cx + side * box.size * .31 - flower.x) < .01);
      assert.ok(Math.abs(box.base - box.size * .164 - (flower.y - flower.radius)) < .01);
    }
  }
});

test("the footer frog jump lands on an existing pad and the panda walks to the bamboo before eating", () => {
  assert.equal(playbook.panda.response, "eat");
  for (const screen of screens) {
    const pond = zooView("frog", screen);
    for (const x of [.15, .85]) {
      const trip = planTrip(zooActs.frog, false, pond, { ...initial, x }, "perform", center, false);
      const pad = sceneSpots("frog", pond)[x < .5 ? 1 : 0];
      const at = project(pond, sampleZooTrip("frog", trip, trip.duration * .84).point, false);
      assert.ok(Math.abs(at.cx - pad.x) < .01 && Math.abs(at.base - pad.y) < at.size * .02);
    }
    const view = zooView("panda", screen), [bamboo] = sceneSpots("panda", view);
    const trip = planCubTrip("panda", zooActs.panda, view, initial, "perform", center, false, playbook.panda.response, bamboo.stop);
    assert.ok(trip.approach.duration > 0);
    const step = sampleCubTrip(view, zooActs.panda, initial, trip, trip.approach.duration + .3);
    assert.equal(step.gesture, "eat");
    const at = project(view, step.point, false);
    assert.ok(Math.abs(at.cx + 55 * at.size / 128 - bamboo.x) < .01);
  }
});

test("both fish bubbles respond and rotating mid-gesture keeps the new contact point", () => {
  for (const slug of ["fish", "cat", "frog", "bird", "butterfly", "bee", "elephant"]) {
    const before = zooView(slug, screens[1]), after = zooView(slug, screens[2]);
    const trip = planPlay(slug, before, initial, playbook[slug].response, false);
    const { trip: next, time } = resizePlay(slug, after, trip, trip.approach.duration + trip.seconds * .32);
    const step = samplePlay(slug, after, next, time);
    const [target] = sceneSpots(slug, after);
    assert.ok(Math.abs(step.t - .32) < 1e-6);
    const frame = project(after, step.point, inAirOrWater(slug));
    const end = project(after, target.stop, inAirOrWater(slug));
    assert.ok(Math.hypot(frame.cx - end.cx, frame.base - end.base) < .1, slug);
    if (slug === "fish") assert.deepEqual(hitSpot([target], target.companion.x, target.companion.y), { index: 0 });
  }
});

test("the fish crosses the arch on one level and clears both pillars before stopping", () => {
  for (const screen of screens) for (const x of [.05, .45, .55, .95]) for (const depth of [0, 1]) {
    const view = zooView("fish", screen);
    const trip = planPlay("fish", view, { x, depth, direction: 1 }, "arch", false);
    const a = project(view, trip.route.from, true), b = project(view, trip.route.to, true);
    const u = a.size / 128;
    assert.ok((b.cx - a.cx) * (x < .5 ? 1 : -1) > a.bodyWidth + 2 * 59 * u);
    assert.ok(a.base - 128 * u >= view.ceiling - .01 && a.base + 22 * u <= view.floor + .01);
    const halfway = samplePlay("fish", view, trip, trip.approach.duration + trip.seconds / 2);
    const fish = project(view, halfway.point, true);
    assert.ok(Math.abs(fish.cx - (a.cx + b.cx) / 2) < .01);
    assert.equal(a.base, fish.base);
    assert.equal(b.base, fish.base);
  }
});

test("the horse and turtle lift at the physical middle of the obstacle after turning", () => {
  for (const [slug, trick] of [["horse", "hurdle"], ["turtle", "hill"]]) for (const screen of screens) {
    const view = zooView(slug, screen);
    const trip = planPlay(slug, view, { x: .16, depth: 0, direction: -1 }, trick, false);
    assert.equal(trip.route.from.depth, trip.route.to.depth);
    let step;
    for (let i = 0; i <= 200; i++) {
      step = samplePlay(slug, view, trip, trip.approach.duration + trip.seconds * i / 200);
      if (step.along >= .5) break;
    }
    const box = project(view, step.point, false);
    const rise = -zooPose(slug, 0, step, 1).travelY;
    assert.ok(rise >= (slug === "horse" ? .25 : .16), slug);
    assert.ok(box.top - rise * box.size > view.ceiling - 2, slug);
  }
});

test("fetch has an outbound chase and a return, and the two landing targets are independent", () => {
  for (const screen of screens) {
    const dog = zooView("dog", screen);
    const trip = planPlay("dog", dog, initial, "fetch", false);
    assert.ok(trip.approach.to.x > initial.x && trip.to.x < initial.x);
    assert.equal(trip.route.to.direction, -1);
    for (const [t, direction] of [[.12, 1], [.32, -1], [.67, -1]]) {
      const step = samplePlay("dog", dog, trip, trip.approach.duration + trip.seconds * t);
      assert.equal(step.point.direction, direction);
    }
    for (const slug of ["frog", "butterfly"]) {
      const view = zooView(slug, screen);
      const [left, right] = [0, 1].map(i => planPlay(slug, view, initial, playbook[slug].response, false, i));
      assert.ok(left.to.x < .5 && right.to.x > .5);
      assert.notEqual(left.to.depth, right.to.depth);
    }
  }
});

test("the ducks circle the lotus together, forage, and accept a new destination immediately", () => {
  for (const screen of screens) {
    const view = zooView("duck", screen), area = pondArea(view), flock = createFlock(view);
    flock.perform(false, "line");
    const sides = flock.ducks.map(() => new Set());
    for (let n = 0; n < 230; n++) {
      flock.advance(1 / 30, false);
      checkPond(flock, area, .85);
      if (n > 52) flock.ducks.forEach((d, i) => sides[i].add(Math.sign(d.x - flock.lotus.x)));
    }
    assert.ok(sides.every(set => set.has(-1) && set.has(1)));
    assert.equal(flock.active, false);
    flock.perform(false, "forage");
    flock.advance(1.2, false);
    assert.ok(flock.ducks.some((_, i) => flock.forage(i) > .5));
    flock.swimTo(area.left, area.top, true);
    assert.ok(flock.ducks.every((_, i) => flock.forage(i) === 0));
    flock.perform(true, "line");
    checkPond(flock, area, .85);
    flock.pause();
    assert.equal(flock.active, false);
  }
});

test("three fixed-size ducks explore the water and pause without drifting", () => {
  for (const screen of screens) {
    const view = zooView("duck", screen), area = pondArea(view);
    let seed = 91;
    const flock = createFlock(view, () => (seed = seed * 16807 % 2147483647) / 2147483647);
    assert.equal(flock.ducks.length, 3);
    assert.ok(area.top - area.size * .87 >= view.ceiling);
    assert.ok(area.bottom + area.size * .12 <= view.floor);
    const start = structuredClone(flock.ducks);
    const games = [];
    for (let frame = 0; frame < 1800; frame++) {
      const before = flock.ducks.map(({ x, y, phase }) => ({ x, y, phase }));
      flock.advance(1 / 30, true);
      checkPond(flock, area, .85);
      flock.ducks.forEach(({ x, y, phase }, i) => {
        const travel = Math.hypot(x - before[i].x, y - before[i].y) / area.size;
        assert.ok(Math.abs(phase - before[i].phase - 1.45 * travel) < 1e-8);
      });
      const diving = flock.ducks.filter((_, i) => flock.dive(i)).length;
      const splashing = flock.ducks.some((_, i) => flock.action(i));
      assert.ok(diving <= 1 && !(diving && splashing));
      const game = diving ? "dive" : splashing ? "splash" : null;
      if (game && game !== games.at(-1)) games.push(game);
    }
    assert.deepEqual(games.slice(0, 3), ["dive", "splash", "dive"]);
    flock.ducks.forEach(({ x, y }, i) => {
      assert.notEqual(x, start[i].x);
      assert.notEqual(y, start[i].y);
    });
    flock.pause();
    const stopped = structuredClone(flock.ducks);
    flock.advance(5, false);
    assert.deepEqual(flock.ducks, stopped);
  }
});

test("the duck spots a fish, kicks, goes under, surfaces with it and lets it go", () => {
  assert.equal(duckDive(0), null);
  assert.ok(duckDive(.1).fish.x < -30);
  const dive = duckDive(.31);
  assert.ok(dive.angle > 90 && dive.kick > .9);
  assert.equal(dive.fish, null);
  const pose = zooPose("duck", 1, { point: initial, walking: 0, phase: 0, progress: 0, action: 0, stride: 0, dive }, 0);
  assert.ok(pose.blink > .9);
  assert.ok(pose.feet * pose.footBX < 0);
  assert.ok(duckDive(.42).sink > 80);
  const caught = duckDive(.7);
  assert.ok(Math.abs(caught.sink) < 1);
  assert.ok(caught.grip > .9 && Math.hypot(caught.fish.x, caught.fish.y) < 10);
  const release = duckDive(.89);
  assert.ok(release.fish.x < caught.fish.x && release.fish.y > caught.fish.y);
  assert.equal(duckDive(.97).fish, null);
  assert.equal(duckDive(1), null);
});

test("manual dives rotate through the flock and yield to taps, splashing and pause", () => {
  const flock = createFlock(zooView("duck", screens[1]));
  const divers = () => flock.ducks.flatMap((_, i) => flock.dive(i) ? [i] : []);
  flock.advance(1, true);
  for (const i of [0, 1, 2, 0]) {
    flock.perform(false, "dive");
    const still = structuredClone(flock.ducks);
    flock.advance(diveSeconds * .42, true);
    assert.deepEqual(divers(), [i]);
    assert.deepEqual(flock.ducks, still);
    flock.advance(diveSeconds * .59, false);
    assert.deepEqual(divers(), []);
    assert.equal(flock.active, false);
  }
  flock.perform(true, "dive");
  flock.resize(zooView("duck", screens[2]));
  assert.ok(duckDive(flock.dive(1)).grip > .9);
  flock.swimTo(640, 240, true);
  assert.deepEqual(divers(), []);
  flock.perform(true, "dive");
  flock.perform(true);
  assert.ok(flock.action(0) > 0);
  assert.deepEqual(divers(), []);
  flock.perform(false, "dive");
  flock.advance(2, false);
  assert.deepEqual(divers(), [0]);
  flock.pause();
  assert.deepEqual(divers(), []);
  assert.equal(flock.active, false);
});

test("the last tap wins mid-swim and reaches the exact waterline even while paused", () => {
  for (const screen of screens) {
    const view = zooView("duck", screen), area = pondArea(view), flock = createFlock(view);
    for (const u of [0, .25, .5, .75, 1]) for (const v of [0, .5, 1]) {
      const target = area.point(u, v);
      flock.swimTo(view.width * (1 - u), view.height * (1 - v), false);
      flock.advance(.37, false);
      const positions = () => flock.ducks.map(({ x, y }) => [x, y]);
      const before = positions();
      flock.swimTo(target.x, target.y, false);
      assert.deepEqual(positions(), before);
      for (let n = 0; n < 110; n++) {
        flock.advance(1 / 30, false);
        checkPond(flock, area, .85);
      }
      assert.equal(flock.target, null);
      assert.ok(flock.ducks.some(d => Math.hypot(d.x - target.x, d.y - target.y) < .001));
      assert.ok(flock.ducks.every(d => Math.hypot(d.x - target.x, d.y - target.y) <= 1.25 * area.size));
    }
  }
});

test("the flock can gather at a duck, play, rotate and respond with reduced motion", () => {
  const view = zooView("duck", screens[1]), flock = createFlock(view);
  const { x, y } = flock.ducks[1];
  flock.join(x, y - .44 * flock.size, false);
  assert.deepEqual(flock.target, { x, y, opacity: 1 });
  flock.advance(4, false);
  assert.ok(Math.hypot(flock.ducks[1].x - x, flock.ducks[1].y - y) < .01);
  for (const d of flock.ducks) assert.ok(Math.hypot(d.x - x, d.y - y) < 2.1 * flock.size);
  flock.swimTo(300, 440, false);
  flock.perform(false);
  flock.advance(1, false);
  assert.equal(new Set(flock.ducks.map((_, i) => flock.action(i))).size, 3);
  const landscape = zooView("duck", screens[2]);
  flock.resize(landscape);
  flock.advance(5, false);
  checkPond(flock, pondArea(landscape), .9);
  flock.swimTo(640, 240, true);
  assert.equal(flock.active, false);
  assert.equal(flock.target, null);
  flock.perform(true);
  assert.ok(flock.ducks.every((_, i) => flock.action(i) > .3));
  checkPond(flock, pondArea(landscape), .9);
});

test("a crow and roar leave room for the raised head at the back and front", () => {
  for (const screen of screens) for (const slug of ["rooster", "lion"]) for (const depth of [0, 1]) {
    const view = zooView(slug, screen);
    const start = { x: .5, depth, direction: -1 };
    const trip = planTrip(zooActs[slug], false, view, start, "perform", center, false);
    const rest = project(view, start, false);
    for (let i = 0; i <= 60; i++) {
      const step = sampleZooTrip(slug, trip, i / 60 * trip.duration);
      const pose = zooPose(slug, 0, step, 0);
      const box = project(view, step.point, false);
      const raised = (box.bodyHeight + pose.headLift * 160 / 128 * box.size) * pose.scaleY;
      assert.equal(box.base, rest.base);
      assert.ok(box.base - raised >= view.ceiling - .01, slug + " frame " + i);
      assert.equal(box.size, rest.size);
    }
  }
});

test("habitats and physical gestures use each animal's own anatomy", () => {
  const pose = (slug, t) => {
    const trip = planTrip(zooActs[slug], inAirOrWater(slug), zooView(slug, screens[1]), initial, "perform", center, true);
    return zooPose(slug, .45, sampleZooTrip(slug, trip, trip.duration * t), 0);
  };
  assert.ok(pose("bear", .5).rise > .9 && pose("panda", .5).rise > .9);
  assert.ok(pose("cat", .17).crouch > .9 && pose("cat", .44).travelY < -.12);
  assert.ok(pose("turtle", .4).crouch > .9);
  assert.ok(pose("elephant", .5).accent < -.5);
  assert.ok(pose("frog", .27).travelY < -.15 && pose("frog", .6).travelY < -.18);
  assert.ok(pose("sheep", .5).travelY < -.2);
  assert.equal(zooActs.duck.habitat, "pond");
  assert.equal(zooActs.fish.habitat, "aquarium");
  assert.deepEqual(slugs.filter(inAirOrWater).sort(), ["bee", "bird", "butterfly", "fish"]);
});

test("each cub explores all four gestures in shuffled rounds", () => {
  for (const slug of ["panda","bear"]) {
    const actions = cubPlaylist(slug);
    const round = () => Array.from({ length: 4 }, () => actions());
    const first = round(), second = round();
    assert.equal(first[0], choices[slug][0]);
    assert.deepEqual(new Set(first), new Set(choices[slug]));
    assert.deepEqual(new Set(second), new Set(first));
    assert.notEqual(first[3], second[0]);
  }
});

test("the cubs keep their size, climb the painted post and climb down before following a tap", () => {
  for (const slug of ["panda", "bear"]) for (const screen of screens) {
    const view = zooView(slug, screen), act = zooActs[slug];
    const geo = cubLandmarks(view);
    const at = (trip, time) => sampleCubTrip(view, act, trip.from, trip, time);
    const post = cubHit(slug, view, geo.trunkX, geo.base - geo.u * 50);
    assert.equal(post, slug === "panda" ? "cane" : "tree");
    assert.equal(cubHit(slug, view, geo.jarX, geo.jarY - geo.u*25), slug === "bear" ? "honey" : undefined);
    assert.equal(cubHit(slug, view, view.width / 2, geo.base), undefined);
    const trip = planCubTrip(slug, act, view, initial, "perform", center, true, post);
    const entry = project(view, initial, false);
    for (let i=0; i<=60; i++) {
      const step = at(trip, trip.duration * i / 60);
      const pose = zooPose(slug, i, step, 0);
      const box = project(view, step.point, false);
      assert.equal(box.size, entry.size);
      assert.ok(box.top + pose.travelY * box.size >= view.ceiling);
      if (step.lift > 0) {
        assert.ok(Math.abs(box.cx - geo.u * 34 - geo.trunkX) < .01);
        assert.ok(pose.stretch > .98);
      }
    }
    const high = at(trip, trip.approach.duration + trip.seconds * .61);
    assert.ok(high.lift > 0 && high.point.height > .99);
    assert.equal(sampleCubTrip(view, act, high.point, null, 0).lift, high.lift);
    const tap = destinationAt(view, .61, .82, false);
    const redirected = planCubTrip(slug, act, view, high.point, "walk", tap, false);
    assert.equal(at(redirected,0).lift, high.lift);
    const mid = at(redirected, redirected.descend * .5);
    assert.ok(mid.lift < high.lift && mid.lift > 0);
    assert.equal(mid.point.x, high.point.x);
    const end = at(redirected,redirected.duration);
    assert.ok(Math.abs(end.point.x - tap.x) < .001 && Math.abs(end.point.depth - tap.depth) < .001);
    assert.equal(zooPose(slug, 0, end, 0).travelY, -0);
  }
});

test("cubs reach with the front paws before drawing up the hind feet and land in reverse order", () => {
  for (const slug of ["bear", "panda"]) {
    const view = zooView(slug, screens[1]), act = zooActs[slug];
    const trip = planCubTrip(slug, act, view, initial, "perform", center, false, slug === "panda" ? "cane" : "tree");
    const at = t => {
      const step = sampleCubTrip(view, act, initial, trip, trip.approach.duration + trip.seconds * t);
      return bearFrame(zooPose(slug, 0, step, 0), slug === "panda");
    };
    for (const frame of [at(.05), at(.96)]) {
      assert.deepEqual(frame.limbs[2].paw, at(0).limbs[2].paw);
      assert.ok(frame.limbs[3].paw.y < 88);
    }
    assert.equal(at(.4).farArm, 0);
    assert.ok(Math.abs(at(.4).maskX - climbFrame(slug === "panda", 0, 0).edge) < .001);
    assert.equal(at(1).farArm, 1);
  }
});

test("cub climbs alternate fixed grips, flex the knee and keep the near paw clear of the eyes", () => {
  for (const panda of [true, false]) {
    const support = [new Set(), new Set()];
    let bent = 0;
    for (let i = 0; i < 100; i++) {
      const phase = i / 100, delta = .001;
      const frame = climbFrame(panda, phase, 0);
      const next = climbFrame(panda, phase + delta, 0);
      for (const hind of [false, true]) {
        const held = [false, true].filter(far => {
          const a = frame.limb(hind, far).paw, b = next.limb(hind, far).paw;
          return Math.abs(b.y - a.y - delta * climbStride) < 1e-6 && Math.abs(b.x - a.x) < 1e-6;
        });
        assert.ok(held.length, "one paw of each pair stays planted as the torso rises");
        if (held.length === 1) support[Number(hind)].add(held[0]);
      }
      const { paw } = frame.limb(false, false);
      assert.ok(paw.x >= trunkCenter && paw.x < frame.edge);
      assert.ok(Math.hypot(paw.x - (frame.head.x - 22), paw.y - (frame.head.y - 4)) > 17);
      const leg = frame.limb(true, false);
      if (leg.elbow.y < Math.min(leg.paw.y, leg.start.y) - 3) bent++;
    }
    assert.ok(bent > 35);
    assert.ok(support.every(pair => pair.size === 2));
  }
});

test("paws meet the bamboo and honey, and the cub gestures return to all fours", () => {
  for (const slug of ["panda", "bear"]) {
    const view = zooView(slug,screens[1]), act = zooActs[slug];
    for (const key of choices[slug]) {
      const trip = planCubTrip(slug, act, view, initial, "perform", center, false, key);
      const sample = t => {
        const step = sampleCubTrip(view, act, initial, trip, trip.approach.duration + trip.seconds*t);
        const pose = zooPose(slug, 0, step, 0);
        return { step, pose, frame: bearFrame(pose, slug === "panda") };
      };
      for (let i=0; i<=40; i++) {
        const { frame } = sample(i/40);
        assert.doesNotMatch(JSON.stringify(frame), /NaN|Infinity|null/);
      }
      const { frame, pose, step } = sample(.5);
      if (key === "eat") {
        assert.equal(frame.limbs[0].pad, 1);
        assert.equal(frame.limbs[2].pad, 1);
        const caneY = Number(frame.bamboo.match(/translate\(64 ([^)]*)/)[1]);
        assert.equal(frame.limbs[1].paw.x,54);
        assert.equal(frame.limbs[3].paw.x,86);
        assert.equal(frame.limbs[1].paw.y,caneY+14);
        assert.equal(frame.limbs[3].paw.y,caneY+17);
      }
      if (key === "wave") assert.equal(frame.limbs[1].pad,1);
      if (key === "roll") assert.ok(Math.abs(pose.tumble)>160 && pose.tuck>.99);
      if (key === "honey") {
        const pot = cubLandmarks(view);
        const box = project(view, step.point,false);
        const dip = sample(.21).frame.limbs[3].paw;
        assert.ok(Math.abs(box.cx + (dip.x - 64)*pot.u - pot.jarX)<.01);
        assert.ok(Math.abs(box.base + (dip.y - 124)*pot.u - (pot.jarY-30*pot.u))<2*pot.u);
        assert.ok(sample(.39).pose.lick>.99);
      }
      if (key === "rest") assert.ok(pose.blink>.99 && pose.crouch>.99);
      if (key === "sniff") assert.ok(pose.crouch>.99 && sample(.84).pose.headLift>0);
      assert.ok(sample(1).frame.limbs.every(limb => limb.paw.y>100));
    }
  }
});

test("panda ambles with shorter steps than the bear over the same path", () => {
  const walks = ["panda", "bear"].map(slug => {
    const view = zooView(slug, screens[3]), act = zooActs[slug];
    const walk = planCubTrip(slug, act, view, {...initial, x:.84}, "walk", {x:.18,depth:.68}, false);
    const lifts = new Set();
    for(let i=1; i<90; i++){
      const step = sampleCubTrip(view,act,initial,walk,walk.duration*i/90);
      const frame = bearFrame(zooPose(slug,0,step,0),slug==="panda");
      frame.limbs.forEach((limb, k) => {
        if(limb.paw.y < [109,110,115,116][k]-3) lifts.add(k);
      });
    }
    assert.equal(lifts.size,4);
    return walk;
  });
  assert.ok(walks[0].duration > walks[1].duration && walks[0].cycles > walks[1].cycles);
});
