const approachSeconds = 1.4;
const carrySeconds = 2.3;
const returnSeconds = 1.35;
const armLiftedAt = 3.15;
const armParkedAt = 5.2;
export const EXCAVATOR_ACTION_SECONDS = approachSeconds + armParkedAt + carrySeconds + returnSeconds;
export const BOOM_LENGTH = 78;
export const STICK_LENGTH = 63;
export const SHOULDER = { x: 112, y: 77 };
// In the parked excavator's coordinates. The two vehicles share this origin at unloading.
export const TRUCK_SCALE = 1.2;
// Keep the wheels on the same ground line as the truck grows around its bed.
export const TRUCK_BED = { centerX: -7, rimY: 153 - 35 * TRUCK_SCALE, halfWidth: 33 * TRUCK_SCALE };
const raised = { boom: -128, stick: 139 };
const carryAngle = -48;
const dumpAngle = 46;
const grainCount = 12;
const pourStart = 3.65;
const grainInterval = .045;
const flightSeconds = .39;
const lastRelease = pourStart + (grainCount - 1) * grainInterval;
const lastArrival = lastRelease + flightSeconds;

// Absolute joint angles: reach the ground, curl inward, lift the load, tip it out.
const beats = [
  { at: 0, boom: -145, stick: 122, bucket: 0, load: 0 },
  { at: .4, boom: -145, stick: 120, bucket: 4, load: 0 },
  { at: 1.35, boom: -165, stick: 119, bucket: 0, load: 0 },
  { at: 2.05, boom: -165, stick: 127, bucket: carryAngle, load: 1 },
  { at: 2.55, boom: -153, stick: 128, bucket: carryAngle, load: 1 },
  { at: armLiftedAt, ...raised, bucket: carryAngle, load: 1 },
  { at: pourStart, ...raised, bucket: dumpAngle, load: 1 },
  { at: lastRelease, ...raised, bucket: dumpAngle, load: 0 },
  { at: lastArrival, ...raised, bucket: dumpAngle, load: 0 },
  { at: armParkedAt, boom: -145, stick: 122, bucket: 0, load: 0 },
];

const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

// -1 is the back-left digging spot, +1 the front-right unloading spot.
// Hold the arm clock at the raised pose throughout the loaded crossing.
export function excavatorRoute(time: number) {
  const at = time - approachSeconds;
  const carryStart = armLiftedAt;
  const carryEnd = carryStart + carrySeconds;
  const headHome = lastArrival + carrySeconds;
  if (at < 0) return { position: -smooth(time / approachSeconds), armTime: 0 };
  if (at < carryStart) return { position: -1, armTime: at };
  if (at < carryEnd) return { position: 2 * smooth((at - carryStart) / carrySeconds) - 1, armTime: armLiftedAt };
  if (at < headHome) return { position: 1, armTime: at - carrySeconds };
  // Fold the arm on the way home, keeping the empty bucket above the loaded truck.
  const returning = smooth((at - headHome) / (returnSeconds + armParkedAt - lastArrival));
  return { position: 1 - returning, armTime: lastArrival + returning * (armParkedAt - lastArrival) };
}
const radians = (degrees: number) => degrees * Math.PI / 180;
// The opening between the teeth, rotated with the bucket about the wrist pin.
const lip = { x: 14, y: 22 };
const release = {
  x: SHOULDER.x + Math.cos(radians(raised.boom)) * BOOM_LENGTH + Math.cos(radians(raised.stick)) * STICK_LENGTH + lip.x * Math.cos(radians(dumpAngle)) - lip.y * Math.sin(radians(dumpAngle)),
  y: SHOULDER.y + Math.sin(radians(raised.boom)) * BOOM_LENGTH + Math.sin(radians(raised.stick)) * STICK_LENGTH + lip.x * Math.sin(radians(dumpAngle)) + lip.y * Math.cos(radians(dumpAngle)),
};

export function truckSandFill(armTime: number) {
  return smooth((armTime - pourStart - flightSeconds) / (lastRelease - pourStart));
}

export function excavatorPose(time: number) {
  const age = Math.max(0, Math.min(armParkedAt, time));
  const end = beats.findIndex((beat) => beat.at >= age);
  const from = beats[Math.max(0, end - 1)];
  const to = beats[Math.max(0, end)];
  const mix = smooth((age - from.at) / (to.at - from.at || 1));
  const boom = from.boom + (to.boom - from.boom) * mix;
  const stick = from.stick + (to.stick - from.stick) * mix;
  const bucket = from.bucket + (to.bucket - from.bucket) * mix;
  const load = from.load + (to.load - from.load) * mix;
  const elbow = {
    x: SHOULDER.x + Math.cos(radians(boom)) * BOOM_LENGTH,
    y: SHOULDER.y + Math.sin(radians(boom)) * BOOM_LENGTH,
  };
  const wrist = {
    x: elbow.x + Math.cos(radians(stick)) * STICK_LENGTH,
    y: elbow.y + Math.sin(radians(stick)) * STICK_LENGTH,
  };
  const pistonEnd = {
    x: SHOULDER.x + Math.cos(radians(boom)) * 40,
    y: SHOULDER.y + Math.sin(radians(boom)) * 40,
  };
  return {
    boom, stick: stick - boom, bucket: bucket - stick, load, elbow, wrist,
    pistonLength: Math.hypot(pistonEnd.x - 104, pistonEnd.y - 87),
    pistonAngle: Math.atan2(pistonEnd.y - 87, pistonEnd.x - 104) * 180 / Math.PI - 90,
    // Soil leaves the lip at the dumping pose, then falls under gravity.
    soil: Array.from({ length: grainCount }, (_, index) => {
      const releasedAt = pourStart + index * grainInterval;
      const fall = (age - releasedAt) / flightSeconds;
      const t = Math.max(0, Math.min(1, fall));
      const spread = (index * 7 % grainCount - 5.5) * 1.8;
      const surface = 1 - (12 - Math.abs(spread) * .35) * truckSandFill(releasedAt + flightSeconds);
      const landingY = TRUCK_BED.rimY + TRUCK_SCALE * surface;
      return {
        x: release.x + (TRUCK_BED.centerX + spread * TRUCK_SCALE - release.x) * t,
        y: release.y + (landingY - release.y) * t * t,
        opacity: fall > 0 && fall < 1 ? Math.min(1, fall * 12, (1 - fall) * 8) : 0,
      };
    }),
  };
}
