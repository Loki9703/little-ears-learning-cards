import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../app/forkliftMotion.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { forkliftPose, FORKLIFT_ACTION_SECONDS } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("the forklift reaches both edges, lifts a stationary pallet, carries it and leaves it at the delivery bay", () => {
  const parked = forkliftPose(0);
  assert.equal(parked.lift, 0);
  assert.deepEqual(forkliftPose(-1), parked);
  assert.equal(forkliftPose(.8).cargoX, parked.cargoX);
  const pickup = forkliftPose(1.55), lifted = forkliftPose(2.45), delivery = forkliftPose(7.4);
  assert.equal(pickup.x, 1);
  assert.equal(pickup.x, lifted.x);
  assert.equal(pickup.depth, lifted.depth);
  assert.ok(lifted.lift > 15);
  assert.equal(forkliftPose(4.7).x, -1);
  for (let age = 1.55; age <= 7.4; age += .02) {
    const pose = forkliftPose(age);
    assert.equal(pose.x, pose.cargoX);
    assert.equal(pose.depth, pose.cargoDepth);
    assert.ok(Math.abs(pose.x) <= 1 && Math.abs(pose.depth) <= 1);
  }
  const rest = forkliftPose(FORKLIFT_ACTION_SECONDS);
  assert.ok(delivery.depth - pickup.depth > 1.8);
  assert.equal(rest.cargoX, delivery.cargoX);
  assert.equal(rest.cargoDepth, delivery.cargoDepth);
  assert.equal(rest.x, parked.x);
  assert.equal(rest.lift, 0);
  assert.deepEqual(forkliftPose(30), rest);
});
