import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../app/excavatorMotion.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { excavatorPose, excavatorRoute, truckSandFill, TRUCK_BED, TRUCK_SCALE, BOOM_LENGTH, STICK_LENGTH, SHOULDER, EXCAVATOR_ACTION_SECONDS } =
  await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("the excavator digs at one edge, crosses with a raised load, then unloads at the other edge", () => {
  const positions = [];
  let carriedAcrossCenter = false;
  let droppedSoil = false;
  for (let t = 0; t <= EXCAVATOR_ACTION_SECONDS; t += .025) {
    const { position, armTime } = excavatorRoute(t);
    positions.push(position);
    const pose = excavatorPose(armTime);
    if (armTime > 0 && armTime < 3.15) assert.equal(position, -1);
    if (Math.abs(position) < .05 && pose.load === 1) {
      carriedAcrossCenter = true;
      assert.equal(armTime, 3.15);
    }
    if (pose.soil.some(particle => particle.opacity > 0)) {
      droppedSoil = true;
      assert.equal(position, 1);
    }
  }
  assert.ok(carriedAcrossCenter && droppedSoil);
  assert.equal(Math.min(...positions), -1);
  assert.equal(Math.max(...positions), 1);
  assert.ok(Math.abs(excavatorRoute(0).position) < 1e-10);
  assert.ok(Math.abs(excavatorRoute(EXCAVATOR_ACTION_SECONDS).position) < 1e-10);
});

test("excavator reaches the soil before curling, carries it up, and dumps it before returning", () => {
  const rest = excavatorPose(0);
  const dig = excavatorPose(1.35);
  assert.ok(dig.wrist.y > rest.wrist.y + 20);
  assert.ok(dig.wrist.y + 30 > 140 && dig.wrist.y + 30 < 148);
  assert.equal(dig.load, 0);
  const scoop = excavatorPose(2.05);
  assert.equal(scoop.load, 1);
  assert.equal(scoop.boom + scoop.stick + scoop.bucket, -48);
  const lift = excavatorPose(3.15);
  assert.equal(lift.load, 1);
  assert.ok(lift.wrist.y < scoop.wrist.y - 20);
  const dump = excavatorPose(3.9);
  assert.ok(dump.load < 1 && dump.load > 0);
  assert.ok(dump.soil.some((particle) => particle.opacity > 0));
  assert.ok(excavatorPose(4).soil[0].y > excavatorPose(3.8).soil[0].y);
  const { soil: restingSoil, ...restingArm } = rest;
  assert.ok(restingSoil.every((particle) => particle.opacity === 0));
  for (const time of [EXCAVATOR_ACTION_SECONDS, 20]) {
    const { soil, ...arm } = excavatorPose(time);
    assert.deepEqual(arm, restingArm);
    assert.ok(soil.every((particle) => particle.opacity === 0));
  }
});

test("the arm links stay joined at constant lengths and the bucket teeth clear the tracks", () => {
  for (let time = 0; time <= EXCAVATOR_ACTION_SECONDS; time += .01) {
    const pose = excavatorPose(time);
    assert.ok(Math.abs(Math.hypot(pose.elbow.x - SHOULDER.x, pose.elbow.y - SHOULDER.y) - BOOM_LENGTH) < 1e-8);
    assert.ok(Math.abs(Math.hypot(pose.wrist.x - pose.elbow.x, pose.wrist.y - pose.elbow.y) - STICK_LENGTH) < 1e-8);
    const angle = (pose.boom + pose.stick + pose.bucket) * Math.PI / 180;
    for (const [x, y] of [[12, 30], [18, 27], [23, 24]]) {
      const toothX = pose.wrist.x + x * Math.cos(angle) - y * Math.sin(angle);
      const toothY = pose.wrist.y + x * Math.sin(angle) + y * Math.cos(angle);
      assert.ok(toothX > 0 && toothY < 150);
      assert.ok(toothX < 35 || toothY < 118, `track collision at ${time}`);
    }
    assert.ok(pose.pistonLength > 28 && Number.isFinite(pose.pistonAngle));
  }
});

test("sand falls from the teeth into the open bed and stays aboard when the excavator leaves", () => {
  const landed = new Set();
  let previous = excavatorPose(0), lastFill = 0;
  for (let t = 0; t <= EXCAVATOR_ACTION_SECONDS + .1; t += .005) {
    const { armTime, position } = excavatorRoute(t);
    const pose = excavatorPose(armTime);
    const fill = truckSandFill(armTime);
    assert.ok(fill >= lastFill && fill <= 1);
    pose.soil.forEach((grain, index) => {
      if (grain.opacity > 0) {
        assert.equal(position, 1);
        assert.ok(Math.abs(grain.x - TRUCK_BED.centerX) < TRUCK_BED.halfWidth - 3);
        assert.ok(grain.y >= previous.soil[index].y);
        if (previous.soil[index].opacity === 0) {
          const angle = (pose.boom + pose.stick + pose.bucket) * Math.PI / 180;
          const lipX = pose.wrist.x + 14 * Math.cos(angle) - 22 * Math.sin(angle);
          const lipY = pose.wrist.y + 14 * Math.sin(angle) + 22 * Math.cos(angle);
          assert.ok(Math.hypot(grain.x - lipX, grain.y - lipY) < 1);
        }
      } else if (previous.soil[index].opacity > 0) {
        assert.ok(grain.y >= TRUCK_BED.rimY - 12 * TRUCK_SCALE && grain.y <= TRUCK_BED.rimY + TRUCK_SCALE);
        landed.add(index);
      }
    });
    if (fill > 0) assert.ok(landed.size > 0);
    previous = pose;
    lastFill = fill;
  }
  assert.equal(landed.size, previous.soil.length);
  assert.equal(lastFill, 1);
  assert.equal(truckSandFill(excavatorRoute(0).armTime), 0);
});

test("soil stays hidden until tipping and joint motion is continuous at each beat", () => {
  for (let time = 0; time < 3.63; time += .03) assert.ok(excavatorPose(time).soil.every((particle) => particle.opacity === 0));
  for (const time of [0, .4, 1.35, 2.05, 2.55, 3.15, 3.65, 4.25, 5.2, 5.6]) {
    const before = excavatorPose(time - .001);
    const after = excavatorPose(time + .001);
    for (const key of ["boom", "stick", "bucket", "load", "pistonLength", "pistonAngle"]) {
      assert.ok(Math.abs(before[key] - after[key]) < .01, key);
    }
  }
});
