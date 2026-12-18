import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { createServer } from "vite";

const source = await readFile(new URL("../app/animalMotion.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { animalProfiles, animalRigs, animalMouths, animalPose, animalFootstep, petFootstep, petLegs,
  dogWalk, catWalk, catPlayEnd, DOG_ACTION_SECONDS, CAT_ACTION_SECONDS, ANIMAL_ACTION_SECONDS } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("every animal card has a motion profile, artwork and three local audio clips", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const animalSection = page.slice(page.indexOf("  animals: {"), page.indexOf("  vehicles: {"));
  const names = [...animalSection.matchAll(/name: "([^"]+)"/g)].map((match) => match[1]);
  assert.equal(names.length, 21);
  assert.equal(names[names.indexOf("小鸭") + 1], "大白鹅");
  for (const field of ["audio", "effect", "lesson"]) {
    const clips = [...animalSection.matchAll(new RegExp(field + ': "(/audio/[^"]+)"', "g"))];
    assert.equal(clips.length, names.length);
    await Promise.all(clips.map(([, path]) => access(new URL("../public" + path, import.meta.url))));
  }
  assert.deepEqual(Object.keys(animalProfiles).sort(), names.sort());
  await Promise.all(Object.values(animalProfiles).map(({ slug }) => access(new URL(`../public/illustrations/${slug}.svg`, import.meta.url))));
  assert.deepEqual(Object.keys(animalRigs).sort(), ["cow", "duck", "elephant", "sheep"]);
  for (const rig of Object.values(animalRigs)) {
    for (const key of ["head", "neck", "tail", "feet", "eye"]) {
      assert.ok(rig[key].every((value) => Number.isFinite(value) && value > 0 && value < 1));
    }
  }
  for (const mouth of Object.values(animalMouths)) {
    assert.ok(mouth.line[2] - mouth.line[0] > .03);
    assert.ok(mouth.opening > 0 && mouth.opening <= .06 && mouth.opening <= mouth.depth);
  }
});

function motionServer() {
  return createServer({
    configFile: false,
    appType: "custom",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
}

test("every animal renders its own SVG before animation or external assets load", async () => {
  const vite = await motionServer();
  try {
    const { default: Scene } = await vite.ssrLoadModule("/app/AnimatedLearningScene.tsx");
    for (const [name, { slug }] of Object.entries(animalProfiles)) {
      const html = renderToStaticMarkup(createElement(Scene, {
        category: "animals", name, isActive: false, motionCycle: 0, motionVariant: 0, playStage: null,
      }));
      // The scene suppresses the generic CSS bounce throughout playback.
      assert.match(html, /\bhas-animal-motion\b/, name);
      const playing = renderToStaticMarkup(createElement(Scene, {
        category: "animals", name, isActive: true, motionCycle: 1, motionVariant: 0, playStage: "sound",
      }));
      assert.match(playing, /\bhas-animal-motion\b/, name);
      const svg = html.match(/<svg\b.*?<\/svg>/s)?.[0];
      assert.ok(svg?.includes('viewBox="0 0 128 128"'), name);
      const marker = slug === "dog" || slug === "cat" ? `${slug}-illustration` : `data-species="${slug}"`;
      assert.ok(svg.includes(marker), name);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity|<image\b/);
      for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) {
        assert.ok(svg.includes(`id="${id}"`), `${slug} missing ${id}`);
      }
    }
  } finally {
    await vite.close();
  }
});

test("both bears stand on their hind paws, walk on all fours and settle back down", async (t) => {
  const vite = await motionServer();
  t.after(() => vite.close());
  const { bearFrame } = await vite.ssrLoadModule("/app/animals/bearMotion.ts");
  for (const profile of [animalProfiles.小熊, animalProfiles.大熊猫]) {
    const sample = (age, activity = 1) => {
      const pose = animalPose(profile, age, activity, 0, age);
      const { limbs } = bearFrame(pose, profile.slug === "panda");
      return limbs.map(({ paw }) => ({ x: paw.x + 128 * pose.travelX, y: paw.y }));
    };
    const rest = sample(0);
    assert.equal(rest.length, 4);
    assert.ok(rest.every(paw => paw.y > 100));
    for (const age of [.5, 5.4]) {
      sample(age).forEach((paw, i) => assert.ok(petLegs[i].hind ? paw.y > 105 : paw.y < 90));
    }
    for (const start of [1.05, 2.85]) {
      const lifted = new Set();
      const planted = new Set();
      const ground = sample(start);
      for (let offset = 0; offset < 1.25; offset += .01) {
        const paws = sample(start + offset);
        const next = sample(start + offset + .001);
        paws.forEach(({ x, y }, i) => {
          if (ground[i].y - y > 3) lifted.add(i);
          if (y === ground[i].y && next[i].y === y) {
            assert.ok(Math.abs(next[i].x - x) < 1e-8);
            planted.add(i);
          }
        });
      }
      assert.equal(lifted.size, 4);
      assert.equal(planted.size, 4);
    }
    assert.deepEqual(sample(.5, 0), rest);
    assert.deepEqual(sample(ANIMAL_ACTION_SECONDS), rest);
  }
});

test("animals greet, move out, turn before returning, and settle without looping during a story", () => {
  for (const profile of Object.values(animalProfiles)) {
    const walk = { cat: catWalk, dog: dogWalk }[profile.slug];
    const turnEnd = walk?.across.start ?? 2.8;
    const homeStart = walk?.home.start ?? 4.61;
    const end = { cat: CAT_ACTION_SECONDS, dog: DOG_ACTION_SECONDS }[profile.slug] ?? ANIMAL_ACTION_SECONDS;
    for (const variant of [0, 1, 2]) {
      const sample = (age) => animalPose(profile, age, 1, variant, age);
      assert.ok(sample(.5).mouth > .8);
      assert.equal(sample(1.5).mouth, 0);
      assert.ok(Math.abs(sample(2.3).travelX) >= .1);
      assert.equal(sample(turnEnd).turn, 1);
      assert.ok(Math.abs(sample(3.5).travelX) < Math.abs(sample(2.3).travelX));
      assert.equal(sample(homeStart).turn, 0);
      assert.ok(sample(5.5).mouth > .8);
      for (const age of [end, end + 1, 12, 18]) {
        const rest = sample(age);
        for (const key of ["travelX", "travelY", "turn", "mouth", "feet", "footAY", "footBX", "footBY", "lean"]) {
          assert.equal(Math.abs(rest[key]), 0, `${profile.slug} ${variant} ${age}: ${key}`);
        }
        assert.equal(rest.scaleX, 1);
        assert.equal(rest.scaleY, 1);
      }
    }
  }
});

test("the duck alternates footfalls on land and paddles in its swimming variation", () => {
  const duck = animalProfiles.小鸭;
  const stepping = animalPose(duck, 1.4, 1, 0, 1.4);
  assert.notEqual(stepping.footAY, stepping.footBY);
  assert.ok(Math.min(stepping.footAY, stepping.footBY) < -.02);
  assert.equal(animalPose(duck, .5, 1, 0, .5).feet, 0);
  const swimming = animalPose(duck, 3.15, 1, 1, 3.15);
  assert.equal(swimming.feet, 0);
  assert.equal(swimming.footBX, 0);
  assert.notEqual(swimming.travelX, 0);
  assert.notEqual(swimming.travelY, 0);
  assert.notEqual(animalPose(duck, 5.3, 1, 0, 5.3).wings, 0);
});

test("birds and insects flap more strongly during playback and settle back into idle motion", () => {
  for (const name of ["小鸭", "大白鹅", "小鸟", "大公鸡", "蝴蝶", "小蜜蜂"]) {
    const wings = (energy, age) => animalPose(animalProfiles[name], .1, energy, 0, age).wings;
    const idle = wings(0, 0);
    assert.ok(idle > 0 && wings(1, 1.6) > idle, name);
    assert.equal(wings(1, ANIMAL_ACTION_SECONDS), idle);
  }
});

test("footfalls keep stance feet grounded and remain continuous at the swing boundary", () => {
  for (let phase = 0; phase < .6; phase += .02) assert.equal(animalFootstep(phase, .07, .04).y, 0);
  assert.ok(animalFootstep(.8, .07, .04).y < -.039);
  for (const phase of [-1, -.4, 0, .6, 1]) {
    const before = animalFootstep(phase - .0001, .07, .04);
    const after = animalFootstep(phase + .0001, .07, .04);
    assert.ok(Math.abs(before.x - after.x) < .001);
    assert.ok(Math.abs(before.y - after.y) < .001);
  }
});

test("the dog explores both sides of the meadow, sniffs, bounds and returns to the center", () => {
  const sample = (variant, age) => animalPose(animalProfiles.小狗, age, 1, variant, age);
  for (const variant of [0, 1, 2]) {
    const left = sample(variant, dogWalk.outward.end);
    const right = sample(variant, dogWalk.across.end);
    assert.ok(left.travelX < -.8 && left.groundY < 0);
    assert.ok(right.travelX > .7 && right.groundY > 0);
    const rest = sample(variant, DOG_ACTION_SECONDS);
    assert.equal(rest.groundY, 0);
    assert.equal(rest.travelX, 0);
  }
  assert.ok(sample(2, 2.3).scaleY < .95);
  assert.ok(sample(1, .45).lean < -.1);
  assert.ok(sample(0, dogWalk.home.start + .43).travelY < -.2);
  assert.ok(sample(0, dogWalk.home.start + 1.08).travelY < -.2);
});

for (const [name, walk, secondTurn, end] of [
  ["小狗", dogWalk, dogWalk.across.end, DOG_ACTION_SECONDS],
  ["小猫", catWalk, catPlayEnd, CAT_ACTION_SECONDS],
]) test(`${name} faces its route, turns in place and resumes from its last position`, () => {
  const sample = age => animalPose(animalProfiles[name], age, 1, 1, age);
  for (const [leg, direction] of [[walk.outward, -1], [walk.across, 1], [walk.home, -1]]) {
    for (let t = leg.start; t < leg.end - .01; t += .02) {
      const pose = sample(t);
      assert.equal(pose.heading, direction);
      assert.equal(pose.gaze, direction);
      assert.ok((sample(t + .01).travelX - pose.travelX) * direction > 0);
    }
  }
  for (const [start, end] of [[walk.outward.end, walk.across.start], [secondTurn, walk.home.start]]) {
    const stop = sample(start);
    for (let t = start; t <= end; t += .02) {
      assert.equal(sample(t).travelX, stop.travelX);
      assert.equal(sample(t).groundY, stop.groundY);
    }
    assert.ok(Math.abs(sample(start + .22).gaze - stop.gaze) > Math.abs(sample(start + .22).heading - stop.heading));
  }
  const interrupted = { x: .64, depth: .22 };
  const replay = animalPose(animalProfiles[name], .3, 1, 1, .3, interrupted);
  assert.equal(replay.travelX, interrupted.x);
  assert.equal(replay.groundY, interrupted.depth);
  assert.equal(Math.abs(sample(end).gaze), 0);
});

test("the kitten reaches both puppy waypoints, bats yarn, stretches on planted paws and pounces", () => {
  const sample = (variant, t) => animalPose(animalProfiles.小猫, t, 1, variant, t);
  for (const variant of [0, 1, 2]) {
    for (const t of [catWalk.outward.end, catWalk.across.end]) {
      const dog = animalPose(animalProfiles.小狗, t, 1, variant, t);
      assert.equal(sample(variant, t).travelX, dog.travelX);
      assert.equal(sample(variant, t).groundY, dog.groundY);
    }
    assert.equal(sample(variant, catPlayEnd).travelX, sample(variant, catWalk.across.end).travelX);
    assert.equal(sample(variant, CAT_ACTION_SECONDS).travelX, 0);
  }
  for (const departure of [catWalk.across.start, catWalk.home.start]) {
    assert.ok(sample(0, departure - .09).pawTap > .95);
  }
  const stretch = sample(1, catWalk.across.end + .40);
  assert.equal(stretch.stretch, 1);
  assert.equal(Math.abs(stretch.travelY), 0);
  assert.ok(stretch.scaleX > 1.07);
  assert.ok(sample(2, catWalk.across.end - .95).crouch > .9);
  assert.ok(sample(2, catWalk.across.end - .39).travelY < -.21);
  assert.equal(Math.abs(sample(2, catWalk.across.end + .16).travelY), 0);
});

test("walking paws swing in four beats while the supporting paws hold their world positions", () => {
  const offsets = petLegs.map(leg => leg.phase);
  assert.equal(new Set(offsets).size, 4);
  const lifted = new Set();
  const delta = .0001;
  for (let distance = 0; distance < 1; distance += .002) {
    const paws = offsets.map((offset) => petFootstep(distance, offset));
    assert.ok(paws.filter(paw => paw.y === 0).length >= 2);
    paws.forEach((paw, index) => {
      if (paw.y < -.07) lifted.add(index);
      const next = petFootstep(distance + delta, offsets[index]);
      if (paw.y === 0 && next.y === 0) {
        assert.ok(Math.abs(next.x - paw.x - delta) < 1e-9);
      }
    });
  }
  assert.equal(lifted.size, 4);
  for (const variant of [0, 1, 2]) {
    for (let age = 1.05; age < 4.61; age += .03) {
      assert.equal(Math.abs(animalPose(animalProfiles.小狗, age, 1, variant, age).travelY), 0);
    }
  }
});

test("each gait stays finite and continuous through turns, action completion, and idle blinking", () => {
  for (const profile of Object.values(animalProfiles)) {
    for (const variant of [0, 1, 2]) {
      for (const activity of [0, .4, 1]) {
        for (let age = 0; age <= 12; age += .03) {
          const pose = animalPose(profile, age, activity, variant, age);
          const next = animalPose(profile, age + .001, activity, variant, age + .001);
          for (const key of Object.keys(pose)) {
            assert.ok(Number.isFinite(pose[key]) && Math.abs(pose[key]) <= 1.1, `${profile.slug}: ${key}`);
            assert.ok(Math.abs(pose[key] - next[key]) < .025, `${profile.slug}: ${key} @ ${age}`);
          }
        }
      }
      const idle = animalPose(profile, 4.6, 0, variant, 4.6);
      assert.equal(idle.blink, 1);
      assert.equal(Math.abs(idle.travelX), 0);
      assert.equal(Math.abs(idle.feet), 0);
    }
  }
});
